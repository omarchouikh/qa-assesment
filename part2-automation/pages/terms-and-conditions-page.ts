const { I } = inject();

class TermsAndConditionsPage {
  // locators
  link = "//bc-footer-links//a[@href='/termsandconditions']";
  pageContent = '[class="contentPage_box"]>div>h1'; // ideal to have data-qa here for better maintainability

  // methods
}

export = new TermsAndConditionsPage();
