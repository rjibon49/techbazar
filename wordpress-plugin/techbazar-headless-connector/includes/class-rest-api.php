<?php

if (!defined('ABSPATH')) {
    exit;
}

final class TBHC_REST_API {

    public static function init(): void {

        add_action(
            'rest_api_init',
            [self::class, 'register_routes']
        );
    }

    public static function register_routes(): void {

        register_rest_route(
            'techbazar/v1',
            '/health',
            [
                'methods' => WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'health'
                ],

                'permission_callback' => '__return_true',
            ]
        );

        register_rest_route(
            'techbazar/v1',
            '/settings',
            [
                'methods' => WP_REST_Server::READABLE,

                'callback' => [
                    self::class,
                    'settings'
                ],

                'permission_callback' => '__return_true',
            ]
        );
    }

    public static function health(): WP_REST_Response {

        $response = new WP_REST_Response(
            [
                'status' => 'ok',

                'service' => 'techbazar-headless-connector',
            ],
            200
        );

        $response->header(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }

    public static function settings(): WP_REST_Response {

        $settings = TBHC_Settings::get();

        $data = [

            'branding' => [

                'site_name' => $settings['site_name'],

                'tagline' => $settings['tagline'],

                'logo' => TBHC_Settings::image_url(
                    (int) $settings['logo_id']
                ),

                'favicon' => TBHC_Settings::image_url(
                    (int) $settings['favicon_id']
                ),

                'primary_color' => $settings['primary_color'],

                'secondary_color' => $settings['secondary_color'],

            ],

            'contact' => [

                'email' => $settings['support_email'],

                'phone' => $settings['support_phone'],

                'whatsapp' => $settings['whatsapp'],

                'address' => $settings['address'],

                'business_hours' => $settings['business_hours'],

            ],

            'social' => [

                'facebook' => $settings['facebook'],

                'instagram' => $settings['instagram'],

                'youtube' => $settings['youtube'],

                'linkedin' => $settings['linkedin'],

            ],

            'announcement' => [

                'enabled' => (bool) $settings['announcement_enabled'],

                'text' => $settings['announcement_text'],

                'link' => $settings['announcement_link'],

            ],

        ];

        $response = new WP_REST_Response(
            $data,
            200
        );

        $response->header(
            'Cache-Control',
            'no-store'
        );

        return $response;
    }
}