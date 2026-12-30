import type { SaveSubmitEvent } from 'flarum/admin/components/AdminPage';
import ExtensionPage, { type ExtensionPageAttrs } from 'flarum/admin/components/ExtensionPage';
import type { TabItem } from 'flarum/common/components/Tabs';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';
export default class AuthorModerationPage extends ExtensionPage {
    oninit(vnode: Mithril.Vnode<ExtensionPageAttrs, this>): void;
    unsavedTabs(): Set<string>;
    saveSettings(e: SaveSubmitEvent): Promise<void>;
    pageTabItems(): ItemList<TabItem>;
    pageTabContent(tab: string, vnode: Mithril.VnodeDOM<ExtensionPageAttrs, this>): Mithril.Children;
    moderationTab(): Mithril.Children;
    authorOnlyTab(): Mithril.Children;
    eligibilityTab(): Mithril.Children;
    integrationsTab(): Mithril.Children;
    resetAuthorModerationSettingsButton(): Mithril.Children;
}
