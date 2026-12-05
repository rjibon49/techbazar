<?php

if (!defined('ABSPATH')) {
    exit;
}

$option = TBHC_Footer::OPTION;

$menu_fields = [
    'company' => 'Company Menu',
    'support' => 'Customer Support Menu',
    'categories' => 'Categories Menu',
];

$color_fields = [
    'background_color' => 'Background Color',
    'text_color' => 'Text Color',
    'heading_color' => 'Heading Color',
];

$newsletter_fields = [
    'newsletter_heading' => 'Newsletter Heading',
    'newsletter_description' => 'Newsletter Description',
    'newsletter_button' => 'Button Text',
    'newsletter_placeholder' => 'Email Placeholder',
];

?>

<div class="wrap tbhc-wrap tbhc-footer-form">

    <div class="tbhc-heading">

        <div>

            <h1>Footer Manager</h1>

            <p>
                Manage the TechBazar storefront footer.
            </p>

        </div>

        <span class="tbhc-version">
            Version <?php echo esc_html(TBHC_VERSION); ?>
        </span>

    </div>

    <?php settings_errors(); ?>

    <form method="post" action="options.php">

        <?php settings_fields('tbhc_footer_group'); ?>

        <!-- General Configuration -->

        <section class="tbhc-card">

            <h2>General Configuration</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[enabled]"
                        value="1"
                        <?php checked($settings['enabled'], true); ?>
                    >

                    Enable Website Footer

                </label>

            </div>

            <div class="tbhc-field tbhc-media-field">

                <label>Footer Logo</label>

                <input
                    type="hidden"
                    class="tbhc-media-id"
                    name="<?php echo esc_attr($option); ?>[logo_id]"
                    value="<?php echo esc_attr($settings['logo_id']); ?>"
                >

                <div class="tbhc-image-preview">

                    <?php

                    $logo = TBHC_Settings::image_url(
                        (int) $settings['logo_id']
                    );

                    if ($logo):

                    ?>

                        <img
                            src="<?php echo esc_url($logo); ?>"
                            alt=""
                        >

                    <?php endif; ?>

                </div>

                <div class="tbhc-actions">

                    <button
                        type="button"
                        class="button tbhc-select-image"
                    >
                        Select Image
                    </button>

                    <button
                        type="button"
                        class="button tbhc-remove-image"
                    >
                        Remove
                    </button>

                </div>

                <p class="description">
                    Leave empty to use the global website logo.
                </p>

            </div>

            <div class="tbhc-field">

                <label for="tbhc-footer-description">
                    Company Description
                </label>

                <textarea
                    id="tbhc-footer-description"
                    rows="4"
                    name="<?php echo esc_attr($option); ?>[description]"
                ><?php echo esc_textarea(
                    $settings['description']
                ); ?></textarea>

            </div>

        </section>

        <!-- Appearance -->

        <section class="tbhc-card">

            <h2>Footer Appearance</h2>

            <div class="tbhc-grid-three">

                <?php foreach (
                    $color_fields as $key => $label
                ): ?>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($key); ?>">

                            <?php echo esc_html($label); ?>

                        </label>

                        <input
                            type="color"
                            id="<?php echo esc_attr($key); ?>"
                            name="<?php echo esc_attr(
                                $option . '[' . $key . ']'
                            ); ?>"
                            value="<?php echo esc_attr(
                                $settings[$key]
                            ); ?>"
                        >

                    </div>

                <?php endforeach; ?>

            </div>

        </section>

        <!-- Navigation Columns -->

        <section class="tbhc-card">

            <h2>Footer Navigation Columns</h2>

            <p class="tbhc-description">

                Footer menus are managed through the
                existing Navigation Menus module.

            </p>

            <?php foreach (
                $menu_fields as $key => $label
            ):

                $enabled_key = 'show_' . $key . '_menu';

                $heading_key = $key . '_heading';

            ?>

                <div class="tbhc-footer-column">

                    <div class="tbhc-field">

                        <label class="tbhc-checkbox">

                            <input
                                type="checkbox"
                                name="<?php echo esc_attr(
                                    $option . '[' . $enabled_key . ']'
                                ); ?>"
                                value="1"
                                <?php checked(
                                    $settings[$enabled_key],
                                    true
                                ); ?>
                            >

                            <?php echo esc_html($label); ?>

                        </label>

                    </div>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($heading_key); ?>">

                            Column Heading

                        </label>

                        <input
                            type="text"
                            id="<?php echo esc_attr($heading_key); ?>"
                            name="<?php echo esc_attr(
                                $option . '[' . $heading_key . ']'
                            ); ?>"
                            value="<?php echo esc_attr(
                                $settings[$heading_key]
                            ); ?>"
                        >

                    </div>

                </div>

            <?php endforeach; ?>

            <a
                class="button"
                href="<?php echo esc_url(
                    admin_url(
                        'admin.php?page=techbazar-headless-menus'
                    )
                ); ?>"
            >
                Manage Navigation Menus
            </a>

        </section>

        <!-- Contact and Social -->

        <section class="tbhc-card">

            <h2>Contact & Social Information</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[show_contact]"
                        value="1"
                        <?php checked(
                            $settings['show_contact'],
                            true
                        ); ?>
                    >

                    Show Contact Information

                </label>

            </div>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[show_social]"
                        value="1"
                        <?php checked(
                            $settings['show_social'],
                            true
                        ); ?>
                    >

                    Show Social Media Links

                </label>

            </div>

            <p class="description">
                Information is retrieved from General Settings.
            </p>

            <a
                class="button"
                href="<?php echo esc_url(
                    admin_url(
                        'admin.php?page=techbazar-headless'
                    )
                ); ?>"
            >
                Edit Contact & Social Information
            </a>

        </section>

        <!-- Newsletter -->

        <section class="tbhc-card">

            <h2>Newsletter Section</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[newsletter_enabled]"
                        value="1"
                        <?php checked(
                            $settings['newsletter_enabled'],
                            true
                        ); ?>
                    >

                    Enable Newsletter Section

                </label>

            </div>

            <div class="notice notice-info inline">

                <p>

                    Newsletter configuration only.
                    Email subscription processing
                    will be implemented separately.

                </p>

            </div>

            <div class="tbhc-grid">

                <?php foreach (
                    $newsletter_fields as $key => $label
                ): ?>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($key); ?>">

                            <?php echo esc_html($label); ?>

                        </label>

                        <input
                            type="text"
                            id="<?php echo esc_attr($key); ?>"
                            name="<?php echo esc_attr(
                                $option . '[' . $key . ']'
                            ); ?>"
                            value="<?php echo esc_attr(
                                $settings[$key]
                            ); ?>"
                        >

                    </div>

                <?php endforeach; ?>

            </div>

        </section>

        <!-- Trust Badges -->

        <section class="tbhc-card">

            <h2>Trust & Service Badges</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[trust_enabled]"
                        value="1"
                        <?php checked(
                            $settings['trust_enabled'],
                            true
                        ); ?>
                    >

                    Enable Trust Badges Section

                </label>

            </div>

            <div class="tbhc-grid">

                <?php foreach (
                    $settings['trust_badges'] as $index => $badge
                ):

                    $prefix = $option
                        . '[trust_badges]['
                        . $index
                        . ']';

                ?>

                    <div class="tbhc-trust-card">

                        <h3>

                            Service Badge
                            <?php echo esc_html(
                                (string) ($index + 1)
                            ); ?>

                        </h3>

                        <div class="tbhc-field">

                            <label class="tbhc-checkbox">

                                <input
                                    type="checkbox"
                                    name="<?php echo esc_attr($prefix); ?>[enabled]"
                                    value="1"
                                    <?php checked(
                                        $badge['enabled'],
                                        true
                                    ); ?>
                                >

                                Enable Badge

                            </label>

                        </div>

                        <div class="tbhc-field">

                            <label for="tbhc-icon-<?php echo esc_attr($index); ?>">
                                Icon
                            </label>

                            <select
                                id="tbhc-icon-<?php echo esc_attr($index); ?>"
                                name="<?php echo esc_attr($prefix); ?>[icon]"
                            >

                                <?php foreach (
                                    $icons as $key => $label
                                ): ?>

                                    <option
                                        value="<?php echo esc_attr($key); ?>"
                                        <?php selected(
                                            $badge['icon'],
                                            $key
                                        ); ?>
                                    >

                                        <?php echo esc_html($label); ?>

                                    </option>

                                <?php endforeach; ?>

                            </select>

                        </div>

                        <div class="tbhc-field">

                            <label for="tbhc-title-<?php echo esc_attr($index); ?>">
                                Title
                            </label>

                            <input
                                type="text"
                                id="tbhc-title-<?php echo esc_attr($index); ?>"
                                name="<?php echo esc_attr($prefix); ?>[title]"
                                value="<?php echo esc_attr(
                                    $badge['title']
                                ); ?>"
                            >

                        </div>

                        <div class="tbhc-field">

                            <label for="tbhc-desc-<?php echo esc_attr($index); ?>">
                                Description
                            </label>

                            <input
                                type="text"
                                id="tbhc-desc-<?php echo esc_attr($index); ?>"
                                name="<?php echo esc_attr($prefix); ?>[description]"
                                value="<?php echo esc_attr(
                                    $badge['description']
                                ); ?>"
                            >

                        </div>

                    </div>

                <?php endforeach; ?>

            </div>

        </section>

        <!-- Payment Methods -->

        <section class="tbhc-card">

            <h2>Payment Methods</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr($option); ?>[show_payment_methods]"
                        value="1"
                        <?php checked(
                            $settings['show_payment_methods'],
                            true
                        ); ?>
                    >

                    Show Payment Method Logos

                </label>

            </div>

            <div class="tbhc-field tbhc-media-field">

                <label>Payment Methods Image</label>

                <input
                    type="hidden"
                    class="tbhc-media-id"
                    name="<?php echo esc_attr($option); ?>[payment_image_id]"
                    value="<?php echo esc_attr(
                        $settings['payment_image_id']
                    ); ?>"
                >

                <div class="tbhc-image-preview">

                    <?php

                    $payment = TBHC_Settings::image_url(
                        (int) $settings['payment_image_id']
                    );

                    if ($payment):

                    ?>

                        <img
                            src="<?php echo esc_url($payment); ?>"
                            alt=""
                        >

                    <?php endif; ?>

                </div>

                <div class="tbhc-actions">

                    <button
                        type="button"
                        class="button tbhc-select-image"
                    >
                        Select Image
                    </button>

                    <button
                        type="button"
                        class="button tbhc-remove-image"
                    >
                        Remove
                    </button>

                </div>

                <p class="description">

                    Upload an image containing the actual
                    payment methods supported by your store.

                </p>

            </div>

        </section>

        <!-- Copyright -->

        <section class="tbhc-card">

            <h2>Copyright Information</h2>

            <div class="tbhc-field">

                <label for="tbhc-copyright">
                    Copyright Text
                </label>

                <input
                    type="text"
                    id="tbhc-copyright"
                    name="<?php echo esc_attr($option); ?>[copyright_text]"
                    value="<?php echo esc_attr(
                        $settings['copyright_text']
                    ); ?>"
                >

                <p class="description">

                    Use {year} to automatically display
                    the current year.

                </p>

            </div>

        </section>

        <!-- API Information -->

        <section class="tbhc-card">

            <h2>Footer REST API</h2>

            <code>

                <?php echo esc_html(
                    rest_url('techbazar/v1/footer')
                ); ?>

            </code>

            <p>

                <a
                    class="button"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="<?php echo esc_url(
                        rest_url('techbazar/v1/footer')
                    ); ?>"
                >
                    Test Footer API
                </a>

            </p>

        </section>

        <?php submit_button('Save Footer Settings'); ?>

    </form>

</div>