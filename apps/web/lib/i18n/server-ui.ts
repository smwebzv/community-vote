import { getMessages } from "./messages";
import { getRequestLocale } from "./locale";

export async function getUi() {
  return getMessages(await getRequestLocale()).ui;
}
