<?php

if (!defined('ABSPATH')) {
    exit;
}

?>

<div class="wrap tbhc-wrap">

    <div class="tbhc-heading">

        <div>

            <h1>Navigation Menus</h1>

            <p>
                Configure navigation menus for the
                TechBazar headless storefront.
            </p>

        </div>

        <span class="tbhc-version">

            Version
            <?php echo esc_html(TBHC_VERSION); ?>

        </span>

    </div>

    <?php settings_errors(); ?>

    <section class="tbhc-card">

        <h2>Menu Management</h2>

        <p class="tbhc-description">

            Create and organize menus using the
            native WordPress Menu Editor. Then assign
            each menu to its storefront location below.

        </p>

        <div class="tbhc-actions">

            <a
                href="<?php echo esc_url(admin_url('nav-menus.php')); ?>"
                class="button button-primary"
            >
                Open WordPress Menu Editor
            </a>

            <a
                href="<?php echo esc_url(admin_url('nav-menus.php?action=edit&menu=0')); ?>"
                class="button"
            >
                Create New Menu
            </a>

        </div>

    </section>

    <?php if (empty($menus)): ?>

        <div class="notice notice-warning inline">

            <p>

                No WordPress menus were found.
                Create a menu before assigning
                storefront navigation locations.

            </p>

        </div>

    <?php endif; ?>

    <form
        method="post"
        action="options.php"
    >

        <?php settings_fields('tbhc_menus_group'); ?>

        <section class="tbhc-card">

            <h2>Menu Locations</h2>

            <p class="tbhc-description">

                Assign existing WordPress menus
                to the following frontend locations.

            </p>

            <?php foreach ($locations as $key => $location): ?>

                <div class="tbhc-menu-location">

                    <div class="tbhc-field">

                        <label
                            for="tbhc-menu-<?php echo esc_attr($key); ?>"
                        >

                            <?php echo esc_html($location['label']); ?>

                        </label>

                        <p class="tbhc-menu-description">

                            <?php echo esc_html($location['description']); ?>

                        </p>

                        <select
                            id="tbhc-menu-<?php echo esc_attr($key); ?>"
                            name="<?php echo esc_attr(TBHC_Menus::OPTION . '[' . $key . ']'); ?>"
                        >

                            <option value="0">
                                -- Select a Menu --
                            </option>

                            <?php foreach ($menus as $menu): ?>

                                <option
                                    value="<?php echo esc_attr($menu->term_id); ?>"

                                    <?php selected(
                                        (int) $settings[$key],
                                        (int) $menu->term_id
                                    ); ?>
                                >

                                    <?php echo esc_html($menu->name); ?>

                                </option>

                            <?php endforeach; ?>

                        </select>

                    </div>

                    <?php if (!empty($settings[$key])): ?>

                        <div class="tbhc-menu-status">

                            <span class="tbhc-status-active">
                                Assigned
                            </span>

                            <a
                                href="<?php echo esc_url(
                                    add_query_arg(
                                        [
                                            'action' => 'edit',
                                            'menu' => (int) $settings[$key]
                                        ],
                                        admin_url('nav-menus.php')
                                    )
                                ); ?>"
                                class="button button-small"
                            >
                                Edit Menu
                            </a>

                        </div>

                    <?php else: ?>

                        <div class="tbhc-menu-status">

                            <span class="tbhc-status-inactive">
                                Not Assigned
                            </span>

                        </div>

                    <?php endif; ?>

                </div>

            <?php endforeach; ?>

        </section>

        <section class="tbhc-card">

            <h2>REST API Endpoints</h2>

            <p>
                Retrieve all storefront navigation menus:
            </p>

            <code>

                <?php echo esc_html(
                    rest_url('techbazar/v1/menus')
                ); ?>

            </code>

            <p>

                <a
                    href="<?php echo esc_url(rest_url('techbazar/v1/menus')); ?>"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="button"
                >

                    Test All Menus API

                </a>

            </p>

            <hr>

            <?php foreach ($locations as $key => $location): ?>

                <div class="tbhc-endpoint-row">

                    <strong>

                        <?php echo esc_html(
                            $location['label']
                        ); ?>

                    </strong>

                    <a
                        href="<?php echo esc_url(
                            rest_url(
                                'techbazar/v1/menus/' . $key
                            )
                        ); ?>"
                        target="_blank"
                        rel="noopener noreferrer"
                    >

                        View JSON

                    </a>

                </div>

            <?php endforeach; ?>

        </section>

        <?php submit_button('Save Menu Settings'); ?>

    </form>

</div>