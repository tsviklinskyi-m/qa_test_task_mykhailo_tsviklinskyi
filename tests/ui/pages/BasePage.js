export class BasePage {
  constructor(page) {
    if (!page) {
      throw new Error('BasePage: Page instance is required');
    }
    this.page = page;
  }

  async open(path = '/') {
    await this.page.goto(path);
  }
}
