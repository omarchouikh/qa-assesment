const { I } = inject();

class OfferSearchFragment {
  // locators
  searchInput = "[data-qa='search-input']";
  searchResults = ".cardEvent";

  noResultIcon = '//div[@class="errorPage_headerImg"]';
  noResultTextTitle = "[data-qa='empty-view-title']";
  noResultTextDescription = "[data-qa='empty-view-description']";

  // methods

  public async typeInTheSearch(input: string): Promise<void> {
    await I.fillField(this.searchInput, input);
    await I.waitForResponse(
      (response) =>
        response.status() === 200 &&
        response
          .url()
          .includes("https://offering.begmedia.com/web/offering.access.api/"),
      10
    );
  }

  public async validateNoContent(dataTable: any): Promise<void> {
    const currentTextTitle = await I.grabTextFrom(this.noResultTextTitle);
    const expectedTitle = dataTable.parse().hashes()[0].expectedTitle;
    const currentTextDescription = await I.grabTextFrom(
      this.noResultTextDescription
    );
    const expectedDescription = dataTable
      .parse()
      .hashes()[0].expectedDescription;

    I.assertContain(currentTextTitle, expectedTitle);
    I.assertContain(currentTextDescription, expectedDescription);
  }

  public async validateAtLeastResults(expectedCount: number): Promise<void> {
    I.seeElement(this.searchResults);
    const results = await I.grabNumberOfVisibleElements(this.searchResults);
    I.assertAbove(results, expectedCount);
  }

}

export = new OfferSearchFragment();
