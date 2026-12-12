/**
 * TechBazar Checkout Draft Regression Test
 *
 * Run in the browser console while signed in
 * with a dedicated staging customer account.
 *
 * This test modifies the customer's checkout draft.
 */

(async () => {
  "use strict";

  const endpoint =
    "/api/account/checkout-draft";

  const headers = {
    Accept: "application/json",

    "Content-Type": "application/json",

    "X-TechBazar-Auth": "1",
  };

  const results = [];

  async function request(method, body) {
    const response = await fetch(endpoint, {
      method,

      credentials: "same-origin",

      cache: "no-store",

      headers,

      ...(body
        ? {
            body: JSON.stringify(body),
          }
        : {}),
    });

    return {
      status: response.status,

      data: await response.json(),
    };
  }

  function report(test, passed) {
    results.push({
      test,

      result: passed ? "PASS" : "FAIL",
    });
  }

  try {
    const initial = await request("GET");

    report(
      "Retrieve checkout draft",

      initial.status === 200,
    );

    if (initial.status !== 200) {
      throw new Error(
        "Checkout draft service unavailable.",
      );
    }

    report(
      "Authenticated owner ID exists",

      Number.isSafeInteger(
        initial.data.ownerId,
      ) && initial.data.ownerId > 0,
    );

    const initialRevision =
      initial.data.revision;

    const shipping = {
      first_name: "Test",

      last_name: "Customer",

      company: "",

      address_1: "Staging Test Address",

      address_2: "",

      city: "Dhaka",

      state: "BD-13",

      postcode: "1207",

      country: "BD",
    };

    const draft = {
      billing_address: {
        ...shipping,

        email: "test@example.com",

        phone: "01700000000",
      },

      shipping_address: shipping,

      separate_shipping: false,

      shipping_methods: [],

      customer_note:
        "Checkout regression test.",

      accept_terms: false,
    };

    const saved = await request("POST", {
      revision: initialRevision,

      draft,
    });

    report(
      "Save checkout draft",

      saved.status === 200,
    );

    if (saved.status !== 200) {
      throw new Error(
        "Unable to save test draft.",
      );
    }

    report(
      "Revision increments",

      saved.data.revision ===
        initialRevision + 1,
    );

    const retrieved = await request("GET");

    report(
      "Retrieve saved checkout draft",

      retrieved.status === 200 &&
        retrieved.data.draft?.customer_note ===
          draft.customer_note,
    );

    const stale = await request("POST", {
      revision: initialRevision,

      draft: {
        ...draft,

        customer_note:
          "Stale update must be rejected.",
      },
    });

    report(
      "Reject stale revision",

      stale.status === 409,
    );

    const invalid = await request("POST", {
      revision: saved.data.revision,

      draft: {
        ...draft,

        billing_address: {
          ...draft.billing_address,

          phone: "123",
        },
      },
    });

    report(
      "Reject invalid phone number",

      invalid.status === 400 ||
        invalid.status === 422,
    );

    const ownerInjection = await request(
      "POST",
      {
        revision: saved.data.revision,

        ownerId: 1,

        draft,
      },
    );

    report(
      "Reject client-supplied owner ID",

      ownerInjection.status === 400 ||
        ownerInjection.status === 422,
    );

    const final = await request("GET");

    report(
      "Rejected requests do not overwrite draft",

      final.data.revision ===
        saved.data.revision &&
        final.data.draft?.customer_note ===
          draft.customer_note,
    );

    report(
      "Stored terms are not payment authorization",

      final.data.draft?.accept_terms === false,
    );

  } catch (error) {

    console.error(
      "Checkout draft regression failed:",
      error.message,
    );

  } finally {

    console.table(results);

    console.log(
      "Passed:",
      results.filter(
        (item) => item.result === "PASS",
      ).length,

      "/",

      results.length,
    );
  }
})();