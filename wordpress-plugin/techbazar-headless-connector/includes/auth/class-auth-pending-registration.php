<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Auth_Pending_Registration {

    private const VERSION = '1.0.0';
    private const OPTION = 'tbhc_pending_registration_db_version';
    private const CLEANUP = 'tbhc_pending_registration_cleanup';
    private const TTL = 86400;

    // ==========================================
    // Database Configuration
    // ==========================================

    private static function table(): string {

        global $wpdb;

        return $wpdb->prefix .
            'tbhc_pending_registrations';
    }

    public static function init(): void {

        add_action(
            'admin_init',
            [self::class, 'maybe_upgrade']
        );

        add_action(
            self::CLEANUP,
            [self::class, 'cleanup']
        );

        if (!wp_next_scheduled(self::CLEANUP)) {
            wp_schedule_event(
                time() + 3600,
                'hourly',
                self::CLEANUP
            );
        }
    }

    public static function deactivate(): void {

        wp_clear_scheduled_hook(self::CLEANUP);
    }

    public static function maybe_upgrade(): void {

        if (
            current_user_can('manage_options') &&
            get_option(self::OPTION) !== self::VERSION
        ) {
            self::install();
        }
    }

    // ==========================================
    // Install Pending Registration Database
    // ==========================================

    public static function install(): bool {

        global $wpdb;

        require_once ABSPATH .
            'wp-admin/includes/upgrade.php';

        $table = self::table();

        $charset =
            $wpdb->get_charset_collate();

        dbDelta("CREATE TABLE {$table} (
            token_hash char(64) NOT NULL,
            email varchar(254) NOT NULL,
            first_name varchar(100) NOT NULL,
            last_name varchar(100) NOT NULL,
            password_hash varchar(255) NOT NULL,
            terms_version varchar(64) NOT NULL,
            accepted_at bigint unsigned NOT NULL,
            otp_hash char(64) NOT NULL,
            otp_expires_at bigint unsigned NOT NULL,
            expires_at bigint unsigned NOT NULL,
            sent_at bigint unsigned NOT NULL,
            attempts int unsigned NOT NULL DEFAULT 0,
            PRIMARY KEY  (token_hash),
            KEY expires_at (expires_at)
        ) ENGINE=InnoDB {$charset};");

        $columns = $wpdb->get_col(
            "SHOW COLUMNS FROM {$table}"
        );

        $required = [
            'token_hash',
            'email',
            'first_name',
            'last_name',
            'password_hash',
            'terms_version',
            'accepted_at',
            'otp_hash',
            'otp_expires_at',
            'expires_at',
            'sent_at',
            'attempts',
        ];

        $indexes = $wpdb->get_results(
            "SHOW INDEX FROM {$table}
             WHERE Key_name = 'PRIMARY'",
            ARRAY_A
        );

        if (
            !is_array($columns) ||
            array_diff($required, $columns) ||
            count((array) $indexes) !== 1 ||
            ($indexes[0]['Column_name'] ?? '') !== 'token_hash'
        ) {
            return false;
        }

        update_option(
            self::OPTION,
            self::VERSION,
            false
        );

        return get_option(self::OPTION) ===
            self::VERSION;
    }

    public static function ready(): bool {

        return
            !is_multisite() &&
            get_option(self::OPTION) === self::VERSION &&
            TBHC_Auth_Registration::ready();
    }

    // ==========================================
    // Expired Registration Cleanup
    // ==========================================

    public static function cleanup(): void {

        global $wpdb;

        if (
            get_option(self::OPTION) !==
            self::VERSION
        ) {
            return;
        }

        $table = self::table();

        for ($i = 0; $i < 10; $i++) {

            $count = $wpdb->query(
                $wpdb->prepare(
                    "DELETE FROM {$table}
                     WHERE expires_at <= %d
                     LIMIT 1000",
                    time()
                )
            );

            if (
                $count === false ||
                $count < 1000
            ) {
                break;
            }
        }
    }

    // ==========================================
    // Response Helpers
    // ==========================================

    private static function error(
        string $code = 'AUTH_UNAVAILABLE',
        int $status = 503
    ): WP_Error {

        return new WP_Error(
            $code,
            'The registration request could not be completed.',
            ['status' => $status]
        );
    }

    private static function accepted(
        bool $registration = false
    ): WP_REST_Response {

        return TBHC_Auth_Response::json(
            $registration
                ? [
                    'accepted' => true,
                    'verificationRequired' => true,
                ]
                : ['accepted' => true],
            202
        );
    }

    // ==========================================
    // Registration Session Token
    // ==========================================

    private static function token(
        WP_REST_Request $request
    ): ?string {

        $token = $request->get_header(
            TBHC_Auth_Session::SESSION_HEADER
        );

        return
            is_string($token) &&
            TBHC_Auth_Session::valid_token($token)
                ? $token
                : null;
    }

    // ==========================================
    // OTP Generation and Hashing
    // ==========================================

    private static function otp_hash(
        string $key,
        string $code
    ): string {

        return hash_hmac(
            'sha256',
            'pending-registration:v1:' .
                $key . ':' . $code,
            wp_salt('auth')
        );
    }

    private static function code(): string {

        return sprintf(
            '%06d',
            random_int(0, 999999)
        );
    }

    // ==========================================
    // Verification Email
    // ==========================================

    private static function mail(
        string $email,
        string $code
    ): void {

        try {

            wp_mail(
                $email,

                'Verify your TechBazar email address',

                "Your verification code is: {$code}\n\n" .

                "This code expires in 15 minutes. " .
                "Enter it only in the browser where you started registration. " .
                "Never share this code. " .
                "If you did not register, ignore this email.\n\n" .

                "TechBazar Customer Support",

                [
                    'Content-Type: text/plain; charset=UTF-8',
                ]
            );

        } catch (Throwable $e) {

            // A delivery failure must not
            // disclose account existence.
        }
    }

    // ==========================================
    // Serialize Registration Operations
    // ==========================================

    private static function lock(
        string $email,
        callable $callback
    ): WP_REST_Response|WP_Error {

        global $wpdb;

        $name = hash_hmac(
            'sha256',
            DB_NAME . ':' .
                $wpdb->prefix . ':' .
                'registration:' . $email,
            wp_salt('auth')
        );

        $locked = $wpdb->get_var(
            $wpdb->prepare(
                'SELECT GET_LOCK(%s, %d)',
                $name,
                3
            )
        );

        if ((string) $locked !== '1') {
            return self::error();
        }

        try {

            return $callback();

        } catch (Throwable $e) {

            return self::error();

        } finally {

            $wpdb->get_var(
                $wpdb->prepare(
                    'SELECT RELEASE_LOCK(%s)',
                    $name
                )
            );
        }
    }

    // ==========================================
    // Create Pending Registration
    // ==========================================

    public static function register(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        if (!self::ready()) {
            return self::error();
        }

        $token = self::token($request);

        $ip = TBHC_Auth_Registration::client_ip(
            $request
        );

        if (
            $token === null ||
            $ip === null
        ) {
            return self::error();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        $input = TBHC_Auth_Registration::validate(
            $body
        );

        if (is_wp_error($input)) {
            return $input;
        }

        $email = $input['email'];

        $limit = TBHC_Auth_Registration::rate_limit(
            $ip,
            $email
        );

        if (is_wp_error($limit)) {
            return $limit;
        }

        // Hash even for existing accounts
        // to reduce timing differences.

        $password_hash = wp_hash_password(
            $input['password']
        );

        unset(
            $input['password'],
            $body
        );

        // Never overwrite an existing account.

        if (email_exists($email)) {

            return self::accepted(true);
        }

        $key = hash('sha256', $token);

        $code = self::code();

        $now = time();

        global $wpdb;

        $inserted = $wpdb->insert(
            self::table(),
            [
                'token_hash' => $key,

                'email' => $email,

                'first_name' =>
                    $input['firstName'],

                'last_name' =>
                    $input['lastName'],

                'password_hash' =>
                    $password_hash,

                'terms_version' =>
                    TBHC_Auth_Config::terms_version(),

                'accepted_at' => $now,

                'otp_hash' =>
                    self::otp_hash($key, $code),

                'otp_expires_at' =>
                    $now + 900,

                'expires_at' =>
                    $now + self::TTL,

                'sent_at' => $now,

                'attempts' => 0,
            ]
        );

        if ($inserted !== 1) {

            return self::error();
        }

        self::mail($email, $code);

        return self::accepted(true);
    }

    // ==========================================
    // Process OTP Verification or Resend
    // ==========================================

    private static function process(
        WP_REST_Request $request,
        bool $verify
    ): WP_REST_Response|WP_Error {

        if (!self::ready()) {
            return self::error();
        }

        $token = self::token($request);

        $ip = TBHC_Auth_Registration::client_ip(
            $request
        );

        if ($ip === null) {
            return self::error();
        }

        $body = TBHC_Auth_Security::read_json(
            $request
        );

        if (is_wp_error($body)) {
            return $body;
        }

        if (
            !TBHC_Auth_Security::allowed_fields(
                $body,
                $verify
                    ? ['email', 'code']
                    : ['email']
            )
        ) {
            return self::error(
                'INVALID_INPUT',
                400
            );
        }

        $email = $body['email'] ?? null;

        $code = $body['code'] ?? null;

        if (!is_string($email)) {
            return self::error(
                'INVALID_INPUT',
                400
            );
        }

        $email = strtolower(trim($email));

        if (
            strlen($email) > 254 ||
            !is_email($email) ||
            sanitize_email($email) !== $email ||
            (
                $verify &&
                (
                    !is_string($code) ||
                    !preg_match(
                        '/\A[0-9]{6}\z/D',
                        $code
                    )
                )
            )
        ) {
            return self::error(
                'INVALID_INPUT',
                400
            );
        }

        $scope = $verify
            ? 'pending_verify'
            : 'pending_resend';

        // Rate limits across registration attempts.

        foreach (
            [
                ['ip', $ip, $verify ? 30 : 20],
                ['email', $email, $verify ? 10 : 5],
            ] as [$kind, $identity, $max]
        ) {

            $limit = TBHC_Auth_Rate_Limit::consume(
                $scope . '_' . $kind,
                $identity,
                $max,
                900
            );

            if (is_wp_error($limit)) {

                return $limit;
            }
        }

        if ($token === null) {

            return $verify
                ? self::error(
                    'INVALID_VERIFICATION_CODE',
                    400
                )
                : self::accepted();
        }

        $key = hash('sha256', $token);

        $mail_code = null;

        $result = self::lock(
            $email,

            static function () use (
                $key,
                $email,
                $code,
                $verify,
                &$mail_code
            ) {

                global $wpdb;

                $table = self::table();

                $row = $wpdb->get_row(
                    $wpdb->prepare(
                        "SELECT * FROM {$table}
                         WHERE token_hash = %s
                         AND email = %s",
                        $key,
                        $email
                    ),
                    ARRAY_A
                );

                if ($wpdb->last_error !== '') {

                    return self::error();
                }

                $now = time();

                if (
                    !$row ||
                    (int) $row['expires_at'] <= $now ||
                    email_exists($email)
                ) {
                    return $verify
                        ? self::error(
                            'INVALID_VERIFICATION_CODE',
                            400
                        )
                        : self::accepted();
                }

                // ==================================
                // Resend Verification Code
                // ==================================

                if (!$verify) {

                    if (
                        $now - (int) $row['sent_at'] < 60
                    ) {
                        return self::accepted();
                    }

                    do {

                        $new_code = self::code();

                    } while (
                        hash_equals(
                            $row['otp_hash'],
                            self::otp_hash($key, $new_code)
                        )
                    );

                    $changed = $wpdb->update(
                        $table,
                        [
                            'otp_hash' =>
                                self::otp_hash(
                                    $key,
                                    $new_code
                                ),

                            'otp_expires_at' =>
                                min(
                                    $now + 900,
                                    (int) $row['expires_at']
                                ),

                            'sent_at' => $now,

                            'attempts' => 0,
                        ],

                        ['token_hash' => $key]
                    );

                    if ($changed !== 1) {

                        return self::error();
                    }

                    $mail_code = $new_code;

                    return self::accepted();
                }

                // ==================================
                // Validate Verification Code
                // ==================================

                if (
                    (int) $row['otp_expires_at'] <= $now ||
                    (int) $row['attempts'] >= 5
                ) {
                    return self::error(
                        'INVALID_VERIFICATION_CODE',
                        400
                    );
                }

                if (
                    !hash_equals(
                        $row['otp_hash'],
                        self::otp_hash($key, $code)
                    )
                ) {

                    $changed = $wpdb->query(
                        $wpdb->prepare(
                            "UPDATE {$table}
                             SET attempts = attempts + 1
                             WHERE token_hash = %s
                             AND attempts < 5",
                            $key
                        )
                    );

                    return $changed === 1
                        ? self::error(
                            'INVALID_VERIFICATION_CODE',
                            400
                        )
                        : self::error();
                }

                if (
                    $row['terms_version'] !==
                    TBHC_Auth_Config::terms_version()
                ) {
                    return self::error(
                        'REGISTRATION_FAILED',
                        400
                    );
                }

                // Consume before creating an account.
                // On ambiguous failure, restart or sign in.

                if (
                    $wpdb->delete(
                        $table,
                        ['token_hash' => $key],
                        ['%s']
                    ) !== 1
                ) {
                    return self::error();
                }

                return self::activate($row);
            }
        );

        // Send email outside the database lock.

        if (is_string($mail_code)) {

            self::mail(
                $email,
                $mail_code
            );
        }

        return $result;
    }

    // ==========================================
    // Create Verified WooCommerce Customer
    // ==========================================

    private static function activate(
        array $row
    ): WP_REST_Response|WP_Error {

        $email = $row['email'];

        if (email_exists($email)) {

            return self::error(
                'INVALID_VERIFICATION_CODE',
                400
            );
        }

        $username =
            'tb_' . bin2hex(random_bytes(12));

        $placeholder =
            bin2hex(random_bytes(32));

        $hash =
            $row['password_hash'];

        // WordPress normally hashes new passwords.
        // Apply the existing hash only to this
        // exact, verified account creation request.

        $filter = static function (
            $data,
            $update,
            $user_id,
            $userdata
        ) use (
            $username,
            $email,
            $placeholder,
            $hash
        ) {

            if (
                !$update &&
                ($userdata['user_login'] ?? '') === $username &&
                ($userdata['user_email'] ?? '') === $email &&
                ($userdata['user_pass'] ?? '') === $placeholder
            ) {
                $data['user_pass'] = $hash;
            }

            return $data;
        };

        add_filter(
            'wp_pre_insert_user_data',
            $filter,
            PHP_INT_MAX,
            4
        );

        try {

            $id = wc_create_new_customer(
                $email,

                $username,

                $placeholder,

                [
                    'first_name' =>
                        $row['first_name'],

                    'last_name' =>
                        $row['last_name'],

                    'display_name' =>
                        $row['first_name'] . ' ' .
                        $row['last_name'],

                    'role' => 'customer',

                    'meta_input' => [

                        '_tbhc_registration_pending' =>
                            '1',

                        '_tbhc_email_verified' =>
                            '0',

                        '_tbhc_registration_source' =>
                            'headless-storefront',

                        '_tbhc_terms_version' =>
                            $row['terms_version'],

                        '_tbhc_terms_accepted_at' =>
                            gmdate(
                                'Y-m-d\TH:i:s\Z',
                                (int) $row['accepted_at']
                            ),
                    ],
                ]
            );

        } finally {

            remove_filter(
                'wp_pre_insert_user_data',
                $filter,
                PHP_INT_MAX
            );
        }

        if (
            is_wp_error($id) ||
            (int) $id <= 0
        ) {
            return self::error(
                'REGISTRATION_FAILED',
                400
            );
        }

        clean_user_cache((int) $id);

        $user = get_user_by(
            'id',
            (int) $id
        );

        if (
            !$user instanceof WP_User ||
            $user->user_email !== $email ||
            $user->user_login !== $username ||
            !TBHC_Auth_Customer::is_customer($user) ||
            !hash_equals($hash, $user->user_pass) ||
            get_user_meta(
                (int) $id,
                '_tbhc_registration_pending',
                true
            ) !== '1'
        ) {
            return self::error();
        }

        update_user_meta(
            (int) $id,
            '_tbhc_email_verified',
            '1'
        );

        if (
            get_user_meta(
                (int) $id,
                '_tbhc_email_verified',
                true
            ) !== '1'
        ) {
            return self::error();
        }

        // Remove pending restriction last.

        delete_user_meta(
            (int) $id,
            '_tbhc_registration_pending'
        );

        if (
            get_user_meta(
                (int) $id,
                '_tbhc_registration_pending',
                true
            ) === '1'
        ) {
            return self::error();
        }

        return TBHC_Auth_Response::json(
            ['success' => true]
        );
    }

    // ==========================================
    // Public REST Service Methods
    // ==========================================

    public static function verify_email(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        return self::process(
            $request,
            true
        );
    }

    public static function resend_verification(
        WP_REST_Request $request
    ): WP_REST_Response|WP_Error {

        return self::process(
            $request,
            false
        );
    }
}