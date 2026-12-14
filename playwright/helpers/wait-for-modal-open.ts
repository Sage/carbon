import { Page, expect } from "@playwright/test";

// Modals take focus only once their opening transition ends, so interacting earlier is racy
const waitForModalOpen = async (page: Page) => {
  await expect(page.getByTestId("modal")).toHaveAttribute("data-state", "open");
};

export default waitForModalOpen;
