type TTranslator = (key: string) => string;

export interface IProductStatusActionLabels {
  column: string;
  archive: string;
  restore: string;
  activate: string;
  archiveTitle: string;
  restoreTitle: string;
  activateTitle: string;
  archiveBody: string;
  restoreBody: string;
  activateBody: string;
  confirm: string;
  cancel: string;
  unavailableActivate: string;
  unavailableArchive: string;
  unavailableRestore: string;
}

export const buildProductStatusActionLabels = (t: TTranslator): IProductStatusActionLabels => ({
  column: t("dashboard.products.actions.column"),
  archive: t("dashboard.products.actions.archive"),
  restore: t("dashboard.products.actions.restore"),
  activate: t("dashboard.products.actions.activate"),
  archiveTitle: t("dashboard.products.actions.archiveTitle"),
  restoreTitle: t("dashboard.products.actions.restoreTitle"),
  activateTitle: t("dashboard.products.actions.activateTitle"),
  archiveBody: t("dashboard.products.actions.archiveBody"),
  restoreBody: t("dashboard.products.actions.restoreBody"),
  activateBody: t("dashboard.products.actions.activateBody"),
  confirm: t("dashboard.products.actions.confirm"),
  cancel: t("dashboard.products.actions.cancel"),
  unavailableActivate: t("dashboard.products.actions.unavailableActivate"),
  unavailableArchive: t("dashboard.products.actions.unavailableArchive"),
  unavailableRestore: t("dashboard.products.actions.unavailableRestore"),
});
