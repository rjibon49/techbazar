<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_Settings {

    public static function defaults(): array {
        return [
            'site_name' => 'TechBazar',

            'tagline' => '',

            'logo_id' => 0,

            'favicon_id' => 0,

            'primary_color' => '#2563eb',

            'secondary_color' => '#111827',

            'support_email' => '',

            'support_phone' => '',

            'whatsapp' => '',

            'address' => '',

            'business_hours' => '',

            'facebook' => '',

            'instagram' => '',

            'youtube' => '',

            'linkedin' => '',

            'announcement_enabled' => false,

            'announcement_text' => '',

            'announcement_link' => '',
        ];
    }

    public static function get(): array {
        $saved = get_option(
            TBHC_OPTION,
            []
        );

        if (!is_array($saved)) {
            $saved = [];
        }

        return wp_parse_args(
            $saved,
            self::defaults()
        );
    }

    public static function sanitize($input): array {

        if (!is_array($input)) {
            return self::get();
        }

        $defaults = self::defaults();

        $output = [];

        $output['site_name'] = sanitize_text_field(
            $input['site_name'] ?? $defaults['site_name']
        );

        $output['tagline'] = sanitize_text_field(
            $input['tagline'] ?? ''
        );

        $output['logo_id'] = self::sanitize_image(
            $input['logo_id'] ?? 0
        );

        $output['favicon_id'] = self::sanitize_image(
            $input['favicon_id'] ?? 0
        );

        $output['primary_color'] = sanitize_hex_color(
            $input['primary_color'] ?? ''
        ) ?: $defaults['primary_color'];

        $output['secondary_color'] = sanitize_hex_color(
            $input['secondary_color'] ?? ''
        ) ?: $defaults['secondary_color'];

        $output['support_email'] = sanitize_email(
            $input['support_email'] ?? ''
        );

        $output['support_phone'] = sanitize_text_field(
            $input['support_phone'] ?? ''
        );

        $output['whatsapp'] = sanitize_text_field(
            $input['whatsapp'] ?? ''
        );

        $output['address'] = sanitize_textarea_field(
            $input['address'] ?? ''
        );

        $output['business_hours'] = sanitize_textarea_field(
            $input['business_hours'] ?? ''
        );

        $social_fields = [
            'facebook',
            'instagram',
            'youtube',
            'linkedin'
        ];

        foreach ($social_fields as $field) {
            $output[$field] = esc_url_raw(
                $input[$field] ?? '',
                ['https']
            );
        }

        $output['announcement_enabled'] =
            !empty($input['announcement_enabled']);

        $output['announcement_text'] =
            sanitize_text_field(
                $input['announcement_text'] ?? ''
            );

        $output['announcement_link'] = esc_url_raw(
            $input['announcement_link'] ?? '',
            ['https']
        );

        return $output;
    }

    private static function sanitize_image($value): int {

        $id = absint($value);

        if (!$id) {
            return 0;
        }

        if (!wp_attachment_is_image($id)) {
            return 0;
        }

        return $id;
    }

    public static function image_url(int $id): string {

        if (!$id) {
            return '';
        }

        $url = wp_get_attachment_image_url(
            $id,
            'full'
        );

        return $url ?: '';
    }
}