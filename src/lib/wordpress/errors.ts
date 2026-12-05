export class WordPressError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(
    message: string,
    status = 500,
    code = "WORDPRESS_ERROR",
  ) {
    super(message);

    this.name = "WordPressError";
    this.status = status;
    this.code = code;
  }
}