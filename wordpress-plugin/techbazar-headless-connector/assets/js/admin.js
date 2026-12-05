(function ($) {
    "use strict";

    $(document).on(
        "click",
        ".tbhc-select-image",
        function (event) {
            event.preventDefault();

            const field = $(this).closest(
                ".tbhc-media-field"
            );

            const frame = wp.media({
                title: "Select an image",

                button: {
                    text: "Use this image",
                },

                library: {
                    type: "image",
                },

                multiple: false,
            });

            frame.on("select", function () {
                const attachment = frame
                    .state()
                    .get("selection")
                    .first()
                    .toJSON();

                field
                    .find(".tbhc-media-id")
                    .val(attachment.id);

                const image = $("<img>", {
                    src: attachment.url,
                    alt: "",
                });

                field
                    .find(".tbhc-image-preview")
                    .empty()
                    .append(image);
            });

            frame.open();
        }
    );

    $(document).on(
        "click",
        ".tbhc-remove-image",
        function (event) {
            event.preventDefault();

            const field = $(this).closest(
                ".tbhc-media-field"
            );

            field
                .find(".tbhc-media-id")
                .val(0);

            field
                .find(".tbhc-image-preview")
                .empty();
        }
    );

})(jQuery);