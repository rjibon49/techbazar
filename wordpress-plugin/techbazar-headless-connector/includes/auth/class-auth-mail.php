<?php

if (!defined('ABSPATH')) {
    exit;
}

// ==========================================
// TechBazar Authentication Email Service
// ==========================================

final class TBHC_Auth_Mail {

    // ======================================
    // Send Email Verification Code
    // ======================================

    public static function verification_code(
        WP_User $user,

        #[\SensitiveParameter]
        string $code
    ): bool {

        if (
            preg_match(
                '/\A[0-9]{6}\z/D',
                $code
            ) !== 1
        ) {
            return false;
        }

        $subject =
            'Verify your TechBazar email address';

        $message =
            "Hello,\n\n" .

            "Your TechBazar email verification code is:\n\n" .

            $code . "\n\n" .

            "This code expires in 15 minutes " .

            "and can only be used once.\n\n" .

            "Never share this code with anyone.\n\n" .

            "If you did not request this code, " .

            "you can ignore this email.\n\n" .

            "Please check your Spam or Junk folder " .

            "if you have difficulty receiving our emails.\n\n" .

            "Thank you,\n" .

            "TechBazar Customer Support";

        return self::send(
            $user->user_email,

            $subject,

            $message
        );
    }

    // ======================================
    // Send Password Reset Token
    // ======================================

    public static function password_reset(
        WP_User $user,

        #[\SensitiveParameter]
        string $token
    ): bool {

        if (
            preg_match(
                '/\A[a-f0-9]{32}_[A-Za-z0-9_-]{43}\z/D',
                $token
            ) !== 1
        ) {
            return false;
        }

        $subject =
            'Reset your TechBazar password';

        $message =
            "Hello,\n\n" .

            "We received a request to reset " .

            "your TechBazar password.\n\n" .

            "Your password reset token is:\n\n" .

            $token . "\n\n" .

            "This token expires in 30 minutes " .

            "and can only be used once.\n\n" .

            "Never share this token with anyone.\n\n" .

            "If you did not request a password reset, " .

            "you can safely ignore this email. " .

            "Your existing password has not changed.\n\n" .

            "Thank you,\n" .

            "TechBazar Customer Support";

        return self::send(
            $user->user_email,

            $subject,

            $message
        );
    }

    // ======================================
    // Send Password Change Notification
    // ======================================

    public static function password_changed(
        WP_User $user
    ): bool {

        $subject =
            'Your TechBazar password has changed';

        $message =
            "Hello,\n\n" .

            "Your TechBazar account password " .

            "has been changed successfully.\n\n" .

            "For your security, previous " .

            "storefront sessions are no longer valid.\n\n" .

            "If you did not make this change, " .

            "please contact TechBazar Customer Support.\n\n" .

            "Thank you,\n" .

            "TechBazar Customer Support";

        return self::send(
            $user->user_email,

            $subject,

            $message
        );
    }

    // ======================================
    // WordPress Mail Transport
    // ======================================

    private static function send(
        string $email,

        string $subject,

        #[\SensitiveParameter]
        string $message
    ): bool {

        if (!is_email($email)) {
            return false;
        }

        try {

            $sent = wp_mail(
                $email,

                $subject,

                $message,

                [
                    'Content-Type: text/plain; charset=UTF-8',
                ]
            );

            if (!$sent) {

                error_log(
                    '[TBHC Auth] Authentication email delivery failed.'
                );
            }

            return $sent;

        } catch (Throwable $error) {

            error_log(
                '[TBHC Auth] Authentication email transport failed.'
            );

            return false;
        }
    }
}