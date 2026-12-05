export class WooCommerceError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(
    message: string,
    status = 500,
    code = "WOOCOMMERCE_ERROR",
  ) {
    super(message);

    this.name = "WooCommerceError";
    this.status = status;
    this.code = code;
  }
}