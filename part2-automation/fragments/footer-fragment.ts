const { I, responsibleGamingPage, termsAndConditionsPage, privacyPolicyPage } = inject();

class FooterFragment {
  // locators

  private pages: Record<string, any> = {
    responsibleGaming: responsibleGamingPage,
    termsAndConditions: termsAndConditionsPage,
    privacyPolicy: privacyPolicyPage,
  };

  // methods

  public async clickFooterLink(item: string, linkName: string): Promise<void> {
    const page = this.pages[item];
    await I.scrollTo(page.link);
    await I.click(linkName);
    await I.seeElement(page.pageContent);
  }

  public async validatePageContent(item: string, expectedTitle: string): Promise<void> {
    const page = this.pages[item];
    const currentText = await I.grabTextFrom(page.pageContent);
    const formatedText = (currentText as string).replace(/\n/g, ' ').replace(/ +/g, ' ').trim();
    I.assertContain(formatedText, expectedTitle);
  }
}

export = new FooterFragment();