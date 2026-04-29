const { footerFragment } = inject();
let state: any = {};

When('the user clicks the {string} footer link for {string}', async (linkName: string, item: string) => {
  await footerFragment.clickFooterLink(item, linkName);
});

Then('the user validates {string} content in the {string} page', async (expectedTitle: string, item: string) => {
  await footerFragment.validatePageContent(item, expectedTitle);
});