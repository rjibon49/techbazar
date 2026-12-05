<?php

if (!defined('ABSPATH')) {
    exit;
}

?>

<div class="tbhc-homepage-form">

    <!-- General Configuration -->

    <section class="tbhc-card">

        <h2>Section Configuration</h2>

        <div class="tbhc-field">

            <label class="tbhc-checkbox">

                <input
                    type="checkbox"
                    name="tbhc_home[enabled]"
                    value="1"
                    <?php checked(
                        $settings['enabled'],
                        true
                    ); ?>
                >

                Enable this section

            </label>

            <p class="description">

                The section must also be published
                to appear on the homepage.

            </p>

        </div>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-section-type">
                    Section Type
                </label>

                <select
                    id="tbhc-section-type"
                    name="tbhc_home[type]"
                >

                    <?php foreach (
                        $types as $key => $label
                    ): ?>

                        <option
                            value="<?php echo esc_attr($key); ?>"

                            <?php selected(
                                $settings['type'],
                                $key
                            ); ?>
                        >

                            <?php echo esc_html($label); ?>

                        </option>

                    <?php endforeach; ?>

                </select>

            </div>

            <div class="tbhc-field">

                <label for="tbhc-section-order">
                    Display Order
                </label>

                <input
                    id="tbhc-section-order"
                    type="number"
                    min="0"
                    max="9999"
                    name="tbhc_home[sort_order]"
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

            <label for="tbhc-section-heading">
                Section Heading
            </label>

            <input
                id="tbhc-section-heading"
                type="text"
                name="tbhc_home[heading]"
                value="<?php echo esc_attr(
                    $settings['heading']
                ); ?>"
                placeholder="Featured Products"
            >

            <p class="description">

                Leave empty if the section does
                not need a visible heading.

            </p>

        </div>

        <div class="tbhc-field">

            <label for="tbhc-section-subtitle">
                Section Subtitle
            </label>

            <input
                id="tbhc-section-subtitle"
                type="text"
                name="tbhc_home[subtitle]"
                value="<?php echo esc_attr(
                    $settings['subtitle']
                ); ?>"
            >

        </div>

    </section>

    <!-- Layout Configuration -->

    <section class="tbhc-card">

        <h2>Layout Configuration</h2>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-section-layout">
                    Display Layout
                </label>

                <select
                    id="tbhc-section-layout"
                    name="tbhc_home[layout]"
                >

                    <option
                        value="grid"
                        <?php selected(
                            $settings['layout'],
                            'grid'
                        ); ?>
                    >
                        Product Grid
                    </option>

                    <option
                        value="carousel"
                        <?php selected(
                            $settings['layout'],
                            'carousel'
                        ); ?>
                    >
                        Carousel / Slider
                    </option>

                </select>

            </div>

            <div class="tbhc-field">

                <label for="tbhc-section-limit">
                    Number of Items
                </label>

                <input
                    id="tbhc-section-limit"
                    type="number"
                    min="1"
                    max="48"
                    name="tbhc_home[item_limit]"
                    value="<?php echo esc_attr(
                        $settings['item_limit']
                    ); ?>"
                >

                <p class="description">

                    Maximum 48 items per section.

                </p>

            </div>

        </div>

        <div class="tbhc-grid-three">

            <?php

            $column_fields = [

                'desktop_columns' => [
                    'label' => 'Desktop Columns',
                    'max' => 8,
                ],

                'tablet_columns' => [
                    'label' => 'Tablet Columns',
                    'max' => 6,
                ],

                'mobile_columns' => [
                    'label' => 'Mobile Columns',
                    'max' => 4,
                ],
            ];

            foreach (
                $column_fields as $key => $field
            ):

            ?>

                <div class="tbhc-field">

                    <label
                        for="<?php echo esc_attr($key); ?>"
                    >

                        <?php echo esc_html(
                            $field['label']
                        ); ?>

                    </label>

                    <input
                        id="<?php echo esc_attr($key); ?>"
                        type="number"
                        min="1"
                        max="<?php echo esc_attr(
                            $field['max']
                        ); ?>"
                        name="tbhc_home[<?php echo esc_attr($key); ?>]"
                        value="<?php echo esc_attr(
                            $settings[$key]
                        ); ?>"
                    >

                </div>

            <?php endforeach; ?>

        </div>

    </section>

    <!-- Product Configuration -->

    <section class="tbhc-card">

        <h2>Product & Category Configuration</h2>

        <p class="tbhc-description">

            Configure the data source for
            category-based or manually selected sections.

            Other product section types will
            automatically retrieve their products.

        </p>

        <div class="tbhc-field">

            <label for="tbhc-home-category">
                Product Category
            </label>

            <?php

            wp_dropdown_categories([
                'taxonomy' => 'product_cat',

                'name' => 'tbhc_home[category_id]',

                'id' => 'tbhc-home-category',

                'hide_empty' => false,

                'hierarchical' => true,

                'show_option_none' =>
                    '-- Select Product Category --',

                'option_none_value' => '0',

                'selected' =>
                    (int) $settings['category_id'],
            ]);

            ?>

            <p class="description">

                Required for Category-wise Products.

            </p>

        </div>

        <div class="tbhc-field">

            <label for="tbhc-home-product-ids">
                Selected Product IDs
            </label>

            <textarea
                id="tbhc-home-product-ids"
                rows="3"
                name="tbhc_home[product_ids]"
                placeholder="13287, 13285, 13283"
            ><?php echo esc_textarea(
                implode(
                    ', ',
                    (array) $settings['product_ids']
                )
            ); ?></textarea>

            <p class="description">

                Separate product IDs with commas.
                Used for Manually Selected Products.

                Products will follow the specified order.

            </p>

        </div>

        <div class="tbhc-field">

            <label for="tbhc-home-category-ids">
                Selected Category IDs
            </label>

            <textarea
                id="tbhc-home-category-ids"
                rows="3"
                name="tbhc_home[category_ids]"
                placeholder="2590, 2592"
            ><?php echo esc_textarea(
                implode(
                    ', ',
                    (array) $settings['category_ids']
                )
            ); ?></textarea>

            <p class="description">

                Used for Product Category Grid.

                Leave empty to use automatic
                category selection in the storefront.

            </p>

        </div>

        <div class="tbhc-field">

            <a
                href="<?php echo esc_url(
                    admin_url('edit.php?post_type=product')
                ); ?>"
                class="button"
                target="_blank"
                rel="noopener noreferrer"
            >

                Open WooCommerce Products

            </a>

        </div>

        <?php if (
            !taxonomy_exists('product_brand')
        ): ?>

            <div class="notice notice-warning inline">

                <p>

                    WooCommerce product_brand
                    taxonomy was not detected.

                    Brand sections require a
                    compatible brands taxonomy.

                </p>

            </div>

        <?php endif; ?>

    </section>

    <!-- Banner Configuration -->

    <section class="tbhc-card">

        <h2>Banner Configuration</h2>

        <div class="tbhc-field">

            <label for="tbhc-home-banner-position">
                Banner Position
            </label>

            <select
                id="tbhc-home-banner-position"
                name="tbhc_home[banner_position]"
            >

                <?php foreach (
                    $banner_positions as $key => $label
                ): ?>

                    <option
                        value="<?php echo esc_attr($key); ?>"

                        <?php selected(
                            $settings['banner_position'],
                            $key
                        ); ?>
                    >

                        <?php echo esc_html($label); ?>

                    </option>

                <?php endforeach; ?>

            </select>

            <p class="description">

                Used for Promotional Banners.

                Hero Slider automatically uses
                the Hero banner position.

            </p>

        </div>

        <a
            href="<?php echo esc_url(
                admin_url('edit.php?post_type=tbhc_banner')
            ); ?>"
            class="button"
            target="_blank"
            rel="noopener noreferrer"
        >

            Manage Banners & Sliders

        </a>

    </section>

    <!-- View All Button -->

    <section class="tbhc-card">

        <h2>View All Button</h2>

        <div class="tbhc-field">

            <label class="tbhc-checkbox">

                <input
                    type="checkbox"
                    name="tbhc_home[show_view_all]"
                    value="1"
                    <?php checked(
                        $settings['show_view_all'],
                        true
                    ); ?>
                >

                Show View All Button

            </label>

        </div>

        <div class="tbhc-grid">

            <div class="tbhc-field">

                <label for="tbhc-view-all-text">
                    Button Text
                </label>

                <input
                    id="tbhc-view-all-text"
                    type="text"
                    name="tbhc_home[view_all_text]"
                    value="<?php echo esc_attr(
                        $settings['view_all_text']
                    ); ?>"
                >

            </div>

            <div class="tbhc-field">

                <label for="tbhc-view-all-url">
                    Button URL
                </label>

                <input
                    id="tbhc-view-all-url"
                    type="text"
                    name="tbhc_home[view_all_url]"
                    value="<?php echo esc_attr(
                        $settings['view_all_url']
                    ); ?>"
                    placeholder="/shop/"
                >

            </div>

        </div>

    </section>

    <!-- API Information -->

    <section class="tbhc-card">

        <h2>Homepage REST API</h2>

        <code>

            <?php echo esc_html(
                rest_url('techbazar/v1/homepage')
            ); ?>

        </code>

        <p>

            <a
                href="<?php echo esc_url(
                    rest_url('techbazar/v1/homepage')
                ); ?>"
                target="_blank"
                rel="noopener noreferrer"
                class="button"
            >

                Test Homepage API

            </a>

        </p>

    </section>

</div>