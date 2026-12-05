<?php

if (!defined('ABSPATH')) {
    exit;
}

$fields = [
    'site_name' => [
        'label' => 'Website Name',
        'type' => 'text',
    ],

    'tagline' => [
        'label' => 'Website Tagline',
        'type' => 'text',
    ],
];

$contact_fields = [
    'support_email' => [
        'label' => 'Support Email',
        'type' => 'email',
    ],

    'support_phone' => [
        'label' => 'Support Phone',
        'type' => 'text',
    ],

    'whatsapp' => [
        'label' => 'WhatsApp Number',
        'type' => 'text',
    ],
];

$social_fields = [
    'facebook' => 'Facebook',
    'instagram' => 'Instagram',
    'youtube' => 'YouTube',
    'linkedin' => 'LinkedIn',
];

?>

<div class="wrap tbhc-wrap">

    <div class="tbhc-heading">

        <div>
            <h1>TechBazar Headless</h1>

            <p>
                Manage your Next.js storefront configuration.
            </p>
        </div>

        <span class="tbhc-version">
            Version <?php echo esc_html(TBHC_VERSION); ?>
        </span>

    </div>

    <?php settings_errors(); ?>

    <form method="post" action="options.php">

        <?php settings_fields('tbhc_settings_group'); ?>

        <!-- Branding -->

        <section class="tbhc-card">

            <h2>Website Branding</h2>

            <p class="tbhc-description">
                Configure the website identity and visual branding.
            </p>

            <div class="tbhc-grid">

                <?php foreach ($fields as $key => $field): ?>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($key); ?>">
                            <?php echo esc_html($field['label']); ?>
                        </label>

                        <input
                            id="<?php echo esc_attr($key); ?>"
                            type="<?php echo esc_attr($field['type']); ?>"
                            name="<?php echo esc_attr(TBHC_OPTION . '[' . $key . ']'); ?>"
                            value="<?php echo esc_attr($settings[$key]); ?>"
                        >

                    </div>

                <?php endforeach; ?>

            </div>

            <div class="tbhc-grid">

                <?php

                $media_fields = [
                    'logo_id' => 'Website Logo',

                    'favicon_id' => 'Website Favicon'
                ];

                foreach ($media_fields as $key => $label):

                    $image_url = TBHC_Settings::image_url(
                        (int) $settings[$key]
                    );

                ?>

                    <div class="tbhc-field tbhc-media-field">

                        <label>
                            <?php echo esc_html($label); ?>
                        </label>

                        <input
                            type="hidden"
                            class="tbhc-media-id"
                            name="<?php echo esc_attr(TBHC_OPTION . '[' . $key . ']'); ?>"
                            value="<?php echo esc_attr($settings[$key]); ?>"
                        >

                        <div class="tbhc-image-preview">

                            <?php if ($image_url): ?>

                                <img
                                    src="<?php echo esc_url($image_url); ?>"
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

                    </div>

                <?php endforeach; ?>

            </div>

            <div class="tbhc-grid">

                <div class="tbhc-field">

                    <label for="primary_color">
                        Primary Color
                    </label>

                    <input
                        id="primary_color"
                        type="color"
                        name="<?php echo esc_attr(TBHC_OPTION); ?>[primary_color]"
                        value="<?php echo esc_attr($settings['primary_color']); ?>"
                    >

                </div>

                <div class="tbhc-field">

                    <label for="secondary_color">
                        Secondary Color
                    </label>

                    <input
                        id="secondary_color"
                        type="color"
                        name="<?php echo esc_attr(TBHC_OPTION); ?>[secondary_color]"
                        value="<?php echo esc_attr($settings['secondary_color']); ?>"
                    >

                </div>

            </div>

        </section>

        <!-- Contact -->

        <section class="tbhc-card">

            <h2>Contact Information</h2>

            <div class="tbhc-grid">

                <?php foreach ($contact_fields as $key => $field): ?>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($key); ?>">
                            <?php echo esc_html($field['label']); ?>
                        </label>

                        <input
                            id="<?php echo esc_attr($key); ?>"
                            type="<?php echo esc_attr($field['type']); ?>"
                            name="<?php echo esc_attr(TBHC_OPTION . '[' . $key . ']'); ?>"
                            value="<?php echo esc_attr($settings[$key]); ?>"
                        >

                    </div>

                <?php endforeach; ?>

            </div>

            <div class="tbhc-field">

                <label for="address">
                    Business Address
                </label>

                <textarea
                    id="address"
                    rows="3"
                    name="<?php echo esc_attr(TBHC_OPTION); ?>[address]"
                ><?php echo esc_textarea($settings['address']); ?></textarea>

            </div>

            <div class="tbhc-field">

                <label for="business_hours">
                    Business Hours
                </label>

                <textarea
                    id="business_hours"
                    rows="3"
                    name="<?php echo esc_attr(TBHC_OPTION); ?>[business_hours]"
                ><?php echo esc_textarea($settings['business_hours']); ?></textarea>

            </div>

        </section>

        <!-- Social Links -->

        <section class="tbhc-card">

            <h2>Social Media Links</h2>

            <div class="tbhc-grid">

                <?php foreach ($social_fields as $key => $label): ?>

                    <div class="tbhc-field">

                        <label for="<?php echo esc_attr($key); ?>">
                            <?php echo esc_html($label); ?>
                        </label>

                        <input
                            id="<?php echo esc_attr($key); ?>"
                            type="url"
                            name="<?php echo esc_attr(TBHC_OPTION . '[' . $key . ']'); ?>"
                            value="<?php echo esc_attr($settings[$key]); ?>"
                            placeholder="https://"
                        >

                    </div>

                <?php endforeach; ?>

            </div>

        </section>

        <!-- Announcement -->

        <section class="tbhc-card">

            <h2>Announcement Bar</h2>

            <div class="tbhc-field">

                <label class="tbhc-checkbox">

                    <input
                        type="checkbox"
                        name="<?php echo esc_attr(TBHC_OPTION); ?>[announcement_enabled]"
                        value="1"
                        <?php checked($settings['announcement_enabled'], true); ?>
                    >

                    Enable Announcement Bar

                </label>

            </div>

            <div class="tbhc-field">

                <label for="announcement_text">
                    Announcement Text
                </label>

                <input
                    id="announcement_text"
                    type="text"
                    name="<?php echo esc_attr(TBHC_OPTION); ?>[announcement_text]"
                    value="<?php echo esc_attr($settings['announcement_text']); ?>"
                >

            </div>

            <div class="tbhc-field">

                <label for="announcement_link">
                    Announcement Link
                </label>

                <input
                    id="announcement_link"
                    type="url"
                    name="<?php echo esc_attr(TBHC_OPTION); ?>[announcement_link]"
                    value="<?php echo esc_attr($settings['announcement_link']); ?>"
                    placeholder="https://"
                >

            </div>

        </section>

        <!-- API Information -->

        <section class="tbhc-card">

            <h2>API Information</h2>

            <p>
                Public storefront configuration endpoint:
            </p>

            <code>
                <?php echo esc_html(rest_url('techbazar/v1/settings')); ?>
            </code>

            <p>

                <a
                    href="<?php echo esc_url(rest_url('techbazar/v1/settings')); ?>"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="button"
                >
                    Test Settings API
                </a>

            </p>

        </section>

        <?php submit_button('Save Settings'); ?>

    </form>

</div>