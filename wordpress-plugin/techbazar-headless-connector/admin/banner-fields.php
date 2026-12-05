<?php

if (!defined('ABSPATH')) {
    exit;
}

$media_fields = [
    'desktop_image_id' => 'Desktop Banner Image',
    'mobile_image_id' => 'Mobile Banner Image',
];

?>

<div class="tbhc-banner-form">

    <section class="tbhc-card">

        <h2>Banner Configuration</h2>

        <div class="tbhc-field">

            <label class="tbhc-checkbox">

                <input
                    type="checkbox"
                    name="tbhc_banner[enabled]"
                    value="1"
                    <?php checked(
                        $settings['enabled'],
                        true
                    ); ?>
                >

                Enable this banner

            </label>

            <p class="description">
                The banner must also be published
                before appearing on the storefront.
            </p>

        </div>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-position">
                    Banner Position
                </label>

                <select
                    id="tbhc-position"
                    name="tbhc_banner[position]"
                >

                    <?php foreach (
                        $positions as $key => $label
                    ): ?>

                        <option
                            value="<?php echo esc_attr($key); ?>"

                            <?php selected(
                                $settings['position'],
                                $key
                            ); ?>
                        >

                            <?php echo esc_html($label); ?>

                        </option>

                    <?php endforeach; ?>

                </select>

            </div>

            <div class="tbhc-field">

                <label for="tbhc-order">
                    Display Order
                </label>

                <input
                    id="tbhc-order"
                    type="number"
                    min="0"
                    max="9999"
                    name="tbhc_banner[sort_order]"
                    value="<?php echo esc_attr(
                        $settings['sort_order']
                    ); ?>"
                >

                <p class="description">
                    Lower numbers appear first.
                </p>

            </div>

        </div>

        <div class="tbhc-field">

            <label for="tbhc-category">
                Product Category
            </label>

            <?php

            wp_dropdown_categories([
                'taxonomy' => 'product_cat',

                'name' => 'tbhc_banner[category_id]',

                'id' => 'tbhc-category',

                'hide_empty' => false,

                'hierarchical' => true,

                'show_option_none' =>
                    '-- No specific category --',

                'option_none_value' => '0',

                'selected' => (int)
                    $settings['category_id'],
            ]);

            ?>

            <p class="description">
                Required for Category Page Banner.
            </p>

        </div>

    </section>

    <!-- Banner Images -->

    <section class="tbhc-card">

        <h2>Banner Images</h2>

        <div class="tbhc-grid">

            <?php foreach (
                $media_fields as $key => $label
            ): ?>

                <?php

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
                        name="tbhc_banner[<?php echo esc_attr($key); ?>]"
                        value="<?php echo esc_attr(
                            $settings[$key]
                        ); ?>"
                    >

                    <div class="tbhc-image-preview tbhc-banner-preview">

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

                    <?php if (
                        $key === 'desktop_image_id'
                    ): ?>

                        <p class="description">
                            Required. Upload an image
                            suitable for desktop screens.
                        </p>

                    <?php else: ?>

                        <p class="description">
                            Optional. The desktop image
                            will be used if left empty.
                        </p>

                    <?php endif; ?>

                </div>

            <?php endforeach; ?>

        </div>

    </section>

    <!-- Banner Content -->

    <section class="tbhc-card">

        <h2>Banner Content</h2>

        <div class="tbhc-field">

            <label for="tbhc-heading">
                Banner Heading
            </label>

            <input
                id="tbhc-heading"
                type="text"
                name="tbhc_banner[heading]"
                value="<?php echo esc_attr(
                    $settings['heading']
                ); ?>"
            >

        </div>

        <div class="tbhc-field">

            <label for="tbhc-subtitle">
                Subtitle / Description
            </label>

            <textarea
                id="tbhc-subtitle"
                rows="3"
                name="tbhc_banner[subtitle]"
            ><?php echo esc_textarea(
                $settings['subtitle']
            ); ?></textarea>

        </div>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-button">
                    Button Text
                </label>

                <input
                    id="tbhc-button"
                    type="text"
                    name="tbhc_banner[button_text]"
                    value="<?php echo esc_attr(
                        $settings['button_text']
                    ); ?>"
                    placeholder="Shop Now"
                >

            </div>

            <div class="tbhc-field">

                <label for="tbhc-target">
                    Link Target
                </label>

                <select
                    id="tbhc-target"
                    name="tbhc_banner[target]"
                >

                    <option
                        value="_self"
                        <?php selected(
                            $settings['target'],
                            '_self'
                        ); ?>
                    >
                        Same Tab
                    </option>

                    <option
                        value="_blank"
                        <?php selected(
                            $settings['target'],
                            '_blank'
                        ); ?>
                    >
                        New Tab
                    </option>

                </select>

            </div>

        </div>

        <div class="tbhc-field">

            <label for="tbhc-link">
                Destination Link
            </label>

            <input
                id="tbhc-link"
                type="text"
                name="tbhc_banner[link]"
                value="<?php echo esc_attr(
                    $settings['link']
                ); ?>"
                placeholder="/shop/"
            >

            <p class="description">
                Use an internal URL such as /shop/
                or a complete HTTPS URL.
            </p>

        </div>

    </section>

    <!-- Scheduling -->

    <section class="tbhc-card">

        <h2>Campaign Scheduling</h2>

        <p class="tbhc-description">

            Leave both dates empty to display
            the banner continuously.

        </p>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-start">
                    Start Date & Time
                </label>

                <input
                    id="tbhc-start"
                    type="datetime-local"
                    name="tbhc_banner[start_at]"
                    value="<?php echo esc_attr(
                        $settings['start_at']
                    ); ?>"
                >

            </div>

            <div class="tbhc-field">

                <label for="tbhc-end">
                    Expiry Date & Time
                </label>

                <input
                    id="tbhc-end"
                    type="datetime-local"
                    name="tbhc_banner[end_at]"
                    value="<?php echo esc_attr(
                        $settings['end_at']
                    ); ?>"
                >

            </div>

        </div>

        <p class="description">

            Timezone:

            <strong>

                <?php echo esc_html(
                    wp_timezone_string()
                ); ?>

            </strong>

        </p>

        <p class="description">
            Invalid date ranges will automatically
            disable the banner for safety.
        </p>

    </section>

</div>