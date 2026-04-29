const { offerSearchFragment } = inject();

Before(() => {
  state = {};
});

When(
  /the user searches matches or competitions with the input (.*)/,
  async (input: string) => {
    await offerSearchFragment.typeInTheSearch(input);
  }
);

Then(
  "the user should should see an error message as search result",
  async (dataTable: any) => {
    await offerSearchFragment.validateNoContent(dataTable);
  }
);

// This step is used to validate that the search results contain at least a certain number of items, 
// which is useful for testing the effectiveness of the search functionality.
// The expectedCount parameter is passed as a string from the feature file, so we convert it to a number before validation.
Then(
  /the user should see at least (\d+) result/,
  async (expectedCount: string) => {
    await offerSearchFragment.validateAtLeastResults(Number(expectedCount));
  }
);
