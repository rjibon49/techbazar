<?php

if (!defined('ABSPATH')) {
    exit;
}

$purge = isset($_GET['purge'])
    && is_string($_GET['purge'])
    ? sanitize_key(
        wp_unslash($_GET['purge'])
    )
    : '';

?>

<div class="wrap tbhc-wrap">

    <div class="tbhc-heading">

        <div>

            <h1>Cache & Webhooks</h1>

            <p>
                Manage storefront cache invalidation
                and secure synchronization.
            </p>

        </div>

        <span class="tbhc-version">
            Version
            <?php echo esc_html(TBHC_VERSION); ?>
        </span>

    </div>

    <?php if ($purge === 'queued'): ?>

        <div class="notice notice-success">

            <p>
                Cache invalidation event has been queued.
            </p>

        </div>

    <?php elseif ($purge === 'unavailable'): ?>

        <div class="notice notice-warning">

            <p>
                Webhook delivery is disabled or
                the event could not be queued.
            </p>

        </div>

    <?php endif; ?>

    <section class="tbhc-card">

        <h2>Webhook Configuration</h2>

        <table class="widefat striped">

            <tbody>

                <tr>

                    <td>
                        <strong>Webhook Status</strong>
                    </td>

                    <td>

                        <?php if ($enabled): ?>

                            <span class="tbhc-status-active">
                                Enabled
                            </span>

                        <?php else: ?>

                            <span class="tbhc-status-inactive">
                                Disabled
                            </span>

                        <?php endif; ?>

                    </td>

                </tr>

                <tr>

                    <td>
                        <strong>Destination</strong>
                    </td>

                    <td>

                        <code>

                            <?php echo esc_html(
                                defined('TBHC_WEBHOOK_URL')
                                    ? TBHC_WEBHOOK_URL
                                    : 'Not configured'
                            ); ?>

                        </code>

                    </td>

                </tr>

                <tr>

                    <td>
                        <strong>Authentication</strong>
                    </td>

                    <td>HMAC-SHA256</td>

                </tr>

                <tr>

                    <td>
                        <strong>Shared Secret</strong>
                    </td>

                    <td>

                        <?php echo esc_html(
                            defined('TBHC_WEBHOOK_SECRET')
                            && is_string(TBHC_WEBHOOK_SECRET)
                            && preg_match(
                                '/^[a-f0-9]{64}$/i',
                                TBHC_WEBHOOK_SECRET
                            )
                                ? 'Configured (hidden)'
                                : 'Not configured'
                        ); ?>

                    </td>

                </tr>

                <tr>

                    <td>
                        <strong>Queue System</strong>
                    </td>

                    <td>

                        <?php echo esc_html(
                            function_exists(
                                'as_schedule_single_action'
                            )
                                ? 'WooCommerce Action Scheduler'
                                : 'WordPress Cron'
                        ); ?>

                    </td>

                </tr>

            </tbody>

        </table>

        <p class="description">

            Webhook URL and secret are configured
            securely in wp-config.php.

        </p>

    </section>

    <section class="tbhc-card">

        <h2>Manual Cache Invalidation</h2>

        <p>

            Queue an event to invalidate all
            TechBazar storefront cache tags.

            This does not delete WordPress posts,
            products, orders or customer data.

        </p>

        <form
            method="post"
            action="<?php echo esc_url(
                admin_url('admin-post.php')
            ); ?>"
        >

            <?php wp_nonce_field(
                'tbhc_purge_cache'
            ); ?>

            <input
                type="hidden"
                name="action"
                value="tbhc_purge_cache"
            >

            <button
                type="submit"
                class="button button-primary"
                <?php disabled(!$enabled); ?>
            >

                Purge Storefront Cache

            </button>

        </form>

    </section>

    <section class="tbhc-card">

        <h2>Last Webhook Delivery</h2>

        <?php if (empty($last_result)): ?>

            <p>No webhook deliveries recorded yet.</p>

        <?php else: ?>

            <table class="widefat striped">

                <tbody>

                    <?php foreach (
                        $last_result as $key => $value
                    ): ?>

                        <tr>

                            <td>

                                <strong>

                                    <?php echo esc_html(
                                        ucwords(
                                            str_replace(
                                                '_',
                                                ' ',
                                                $key
                                            )
                                        )
                                    ); ?>

                                </strong>

                            </td>

                            <td>

                                <?php echo esc_html(
                                    is_bool($value)
                                        ? (
                                            $value
                                                ? 'Yes'
                                                : 'No'
                                        )
                                        : (
                                            is_scalar($value)
                                                ? (string) $value
                                                : ''
                                        )
                                ); ?>

                            </td>

                        </tr>

                    <?php endforeach; ?>

                </tbody>

            </table>

        <?php endif; ?>

    </section>

    <section class="tbhc-card">

        <h2>Automatic Cache Events</h2>

        <table class="widefat striped">

            <thead>

                <tr>
                    <th>Event</th>
                    <th>Cache Scope</th>
                </tr>

            </thead>

            <tbody>

                <?php

                $events = [
                    'Product update' =>
                        'Products and homepage',

                    'Stock update' =>
                        'Products and homepage',

                    'Category update' =>
                        'Categories, products and menus',

                    'Brand update' =>
                        'Brands and products',

                    'General settings' =>
                        'Branding and footer',

                    'Navigation update' =>
                        'Menus and footer',

                    'Banner update' =>
                        'Banners and homepage',

                    'Homepage update' =>
                        'Homepage sections',

                    'Footer update' =>
                        'Footer configuration',
                ];

                foreach (
                    $events as $event => $scope
                ):

                ?>

                    <tr>

                        <td>
                            <?php echo esc_html($event); ?>
                        </td>

                        <td>
                            <?php echo esc_html($scope); ?>
                        </td>

                    </tr>

                <?php endforeach; ?>

            </tbody>

        </table>

    </section>

</div>