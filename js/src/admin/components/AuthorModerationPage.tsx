import app from 'flarum/admin/app';
import type { SaveSubmitEvent } from 'flarum/admin/components/AdminPage';
import ExtensionPage, { type ExtensionPageAttrs } from 'flarum/admin/components/ExtensionPage';
import ExtensionPermissionGrid from 'flarum/admin/components/ExtensionPermissionGrid';
import SettingsSection from 'flarum/admin/components/SettingsSection';
import isExtensionEnabled from 'flarum/admin/utils/isExtensionEnabled';
import Form from 'flarum/common/components/Form';
import Icon from 'flarum/common/components/Icon';
import type { TabItem } from 'flarum/common/components/Tabs';
import extractText from 'flarum/common/utils/extractText';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';

const prefix = 'huseyinfiliz-author-moderation';

const SETTING_TAB_MAP: Record<string, string> = {
  [`${prefix}.moderation_enabled`]: 'moderation',
  [`${prefix}.restore_others`]: 'moderation',
  [`${prefix}.author_only_enabled`]: 'author_only',
  [`${prefix}.warning_limit_enabled`]: 'eligibility',
  [`${prefix}.warning_threshold`]: 'eligibility',
};

const INTEGRATIONS = [
  { id: 'flarum-lock', name: 'Flarum Lock', icon: 'fas fa-lock', descriptionKey: 'lock_description' },
  { id: 'fof-moderator-warnings', name: 'FoF Moderator Warnings', icon: 'fas fa-exclamation-triangle', descriptionKey: 'warnings_description' },
  { id: 'flarum-audit', name: 'Flarum Audit', icon: 'fas fa-clipboard-list', descriptionKey: 'audit_description' },
  { id: 'flarum-tags', name: 'Flarum Tags', icon: 'fas fa-tags', descriptionKey: 'tags_description' },
] as const;

export default class AuthorModerationPage extends ExtensionPage {
  oninit(vnode: Mithril.Vnode<ExtensionPageAttrs, this>): void {
    super.oninit(vnode);

    this.setting(`${prefix}.moderation_enabled`, '1');
    this.setting(`${prefix}.restore_others`, '0');
    this.setting(`${prefix}.author_only_enabled`, '1');
    this.setting(`${prefix}.warning_limit_enabled`, '0');
    this.setting(`${prefix}.warning_threshold`, '3');
  }

  unsavedTabs(): Set<string> {
    const result = super.unsavedTabs();
    const dirtyKeys = Object.keys(this.dirty()).filter(
      (key) => app.data.settings[key] !== undefined || this.settings[key]?.() !== this.initialValues.get(key)
    );

    for (const key of dirtyKeys) {
      const tab = SETTING_TAB_MAP[key];
      if (tab) {
        result.add(tab);
      }
    }

    return result;
  }

  saveSettings(e: SaveSubmitEvent) {
    const warningEnabled = ['1', 'true'].includes(String(this.setting(`${prefix}.warning_limit_enabled`)()));

    if (warningEnabled) {
      const thresholdRaw = String(this.setting(`${prefix}.warning_threshold`)()).trim();
      const threshold = Number(thresholdRaw);

      if (!thresholdRaw || !Number.isInteger(threshold) || threshold < 1) {
        e.preventDefault();
        app.alerts.show({ type: 'error' }, app.translator.trans(`${prefix}.admin.settings.invalid_warning_threshold`));
        return Promise.reject();
      }
    }

    return super.saveSettings(e);
  }

  pageTabItems(): ItemList<TabItem> {
    const items = super.pageTabItems();
    const unsavedTabs = this.unsavedTabs();
    const unsavedLabel = extractText(app.translator.trans('core.admin.extension.unsaved_changes'));

    items.add(
      'moderation',
      {
        id: 'moderation',
        label: app.translator.trans(`${prefix}.admin.tabs.moderation`),
        icon: 'fas fa-user-shield',
        indicator: unsavedTabs.has('moderation'),
        indicatorLabel: unsavedTabs.has('moderation') ? unsavedLabel : undefined,
      },
      100
    );
    items.add(
      'author_only',
      {
        id: 'author_only',
        label: app.translator.trans(`${prefix}.admin.tabs.author_only`),
        icon: 'fas fa-user-pen',
        indicator: unsavedTabs.has('author_only'),
        indicatorLabel: unsavedTabs.has('author_only') ? unsavedLabel : undefined,
      },
      90
    );
    items.add(
      'eligibility',
      {
        id: 'eligibility',
        label: app.translator.trans(`${prefix}.admin.tabs.eligibility`),
        icon: 'fas fa-user-check',
        indicator: unsavedTabs.has('eligibility'),
        indicatorLabel: unsavedTabs.has('eligibility') ? unsavedLabel : undefined,
      },
      80
    );
    items.add(
      'integrations',
      {
        id: 'integrations',
        label: app.translator.trans(`${prefix}.admin.tabs.integrations`),
        icon: 'fas fa-puzzle-piece',
      },
      70
    );

    return items;
  }

  pageTabContent(tab: string, vnode: Mithril.VnodeDOM<ExtensionPageAttrs, this>): Mithril.Children {
    switch (tab) {
      case 'moderation':
        return <div className="ExtensionPage-settings AuthorModerationPage">{this.moderationTab()}</div>;
      case 'author_only':
        return <div className="ExtensionPage-settings AuthorModerationPage">{this.authorOnlyTab()}</div>;
      case 'eligibility':
        return <div className="ExtensionPage-settings AuthorModerationPage">{this.eligibilityTab()}</div>;
      case 'integrations':
        return <div className="ExtensionPage-settings AuthorModerationPage">{this.integrationsTab()}</div>;
      case 'permissions':
        return (
          <div className="ExtensionPage-permissions AuthorModerationPage-permissions">
            <div className="AuthorModerationPage-callout AuthorModerationPage-callout--spaced">
              <Icon name="fas fa-info-circle" className="AuthorModerationPage-calloutIcon" />
              <p>{app.translator.trans(`${prefix}.admin.permissions_help`)}</p>
            </div>
            <div className="AuthorModerationPage-permissionsGrid">
              <ExtensionPermissionGrid extensionId={this.extension.id} />
            </div>
          </div>
        );
      default:
        return super.pageTabContent(tab, vnode);
    }
  }

  moderationTab(): Mithril.Children {
    return (
      <Form className="AdminPage-settingsForm AdminPage-settingsForm--sectioned">
        <SettingsSection
          id={`${prefix}-section-moderation`}
          label={app.translator.trans(`${prefix}.admin.tabs.moderation`)}
          description={app.translator.trans(`${prefix}.admin.moderation_help`)}
          icon="fas fa-user-shield"
        >
          {this.buildSettingComponent({
            setting: `${prefix}.moderation_enabled`,
            type: 'boolean',
            label: app.translator.trans(`${prefix}.admin.settings.moderation_enabled`),
            help: app.translator.trans(`${prefix}.admin.settings.moderation_enabled_help`),
          })}
          {this.buildSettingComponent({
            setting: `${prefix}.restore_others`,
            type: 'boolean',
            label: app.translator.trans(`${prefix}.admin.settings.restore_others`),
            help: app.translator.trans(`${prefix}.admin.settings.restore_others_help`),
          })}
        </SettingsSection>

        <SettingsSection
          id={`${prefix}-section-boundaries`}
          label={app.translator.trans(`${prefix}.admin.sections.boundaries_title`)}
          icon="fas fa-shield-alt"
        >
          <div className="AuthorModerationPage-callout">
            <Icon name="fas fa-shield-alt" className="AuthorModerationPage-calloutIcon" />
            <p>{app.translator.trans(`${prefix}.admin.exemption_help`)}</p>
          </div>
          <div className="AuthorModerationPage-callout">
            <Icon name="fas fa-lock" className="AuthorModerationPage-calloutIcon" />
            <p>{app.translator.trans(`${prefix}.admin.lock_help`)}</p>
          </div>
        </SettingsSection>

        <div className="Form-group Form-controls">
          {this.submitButton()}
          {this.resetAuthorModerationSettingsButton()}
        </div>
      </Form>
    );
  }

  authorOnlyTab(): Mithril.Children {
    return (
      <Form className="AdminPage-settingsForm AdminPage-settingsForm--sectioned">
        <SettingsSection
          id={`${prefix}-section-author-only`}
          label={app.translator.trans(`${prefix}.admin.tabs.author_only`)}
          description={app.translator.trans(`${prefix}.admin.author_only_help`)}
          icon="fas fa-user-pen"
        >
          {this.buildSettingComponent({
            setting: `${prefix}.author_only_enabled`,
            type: 'boolean',
            label: app.translator.trans(`${prefix}.admin.settings.author_only_enabled`),
            help: app.translator.trans(`${prefix}.admin.settings.author_only_enabled_help`),
          })}
        </SettingsSection>

        <div className="Form-group Form-controls">
          {this.submitButton()}
          {this.resetAuthorModerationSettingsButton()}
        </div>
      </Form>
    );
  }

  eligibilityTab(): Mithril.Children {
    const available: boolean = Boolean(isExtensionEnabled('fof-moderator-warnings'));

    return (
      <Form className="AdminPage-settingsForm AdminPage-settingsForm--sectioned">
        <SettingsSection
          id={`${prefix}-section-eligibility`}
          label={app.translator.trans(`${prefix}.admin.tabs.eligibility`)}
          description={app.translator.trans(`${prefix}.admin.warning_help`)}
          icon="fas fa-user-check"
        >
          {!available && (
            <div className="AuthorModerationPage-callout AuthorModerationPage-callout--warning">
              <Icon name="fas fa-exclamation-triangle" className="AuthorModerationPage-calloutIcon" />
              <p>{app.translator.trans(`${prefix}.admin.warnings_unavailable`)}</p>
            </div>
          )}
          {this.buildSettingComponent({
            setting: `${prefix}.warning_limit_enabled`,
            type: 'boolean',
            label: app.translator.trans(`${prefix}.admin.settings.warning_limit_enabled`),
            disabled: !available,
          })}
          {this.buildSettingComponent({
            setting: `${prefix}.warning_threshold`,
            type: 'number',
            label: app.translator.trans(`${prefix}.admin.settings.warning_threshold`),
            help: app.translator.trans(`${prefix}.admin.settings.warning_threshold_help`),
            min: 1,
            step: 1,
            required: true,
            disabled: !available || !['1', 'true'].includes(String(this.setting(`${prefix}.warning_limit_enabled`)())),
          })}
        </SettingsSection>

        <div className="Form-group Form-controls">
          {this.submitButton()}
          {this.resetAuthorModerationSettingsButton()}
        </div>
      </Form>
    );
  }

  integrationsTab(): Mithril.Children {
    return (
      <div className="AuthorModerationPage-sections">
        <SettingsSection
          id={`${prefix}-section-integrations`}
          label={app.translator.trans(`${prefix}.admin.tabs.integrations`)}
          description={app.translator.trans(`${prefix}.admin.integrations_help`)}
          icon="fas fa-puzzle-piece"
        >
          <div className="AuthorModerationPage-integrations">
            {INTEGRATIONS.map((integration) => {
              const enabled: boolean = Boolean(isExtensionEnabled(integration.id));

              return (
                <div className="AuthorModerationPage-integration" key={integration.id}>
                  <div className="AuthorModerationPage-integrationInfo">
                    <span className="AuthorModerationPage-integrationIcon">
                      <Icon name={integration.icon} />
                    </span>
                    <div className="AuthorModerationPage-integrationText">
                      <strong>{integration.name}</strong>
                      <p className="helpText">{app.translator.trans(`${prefix}.admin.integrations.${integration.descriptionKey}`)}</p>
                    </div>
                  </div>
                  <span className={`AuthorModerationPage-status AuthorModerationPage-status--${enabled ? 'enabled' : 'disabled'}`}>
                    {app.translator.trans(`${prefix}.admin.${enabled ? 'available' : 'unavailable'}`)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="AuthorModerationPage-callout">
            <Icon name="fas fa-info-circle" className="AuthorModerationPage-calloutIcon" />
            <p>{app.translator.trans(`${prefix}.admin.audit_help`)}</p>
          </div>
        </SettingsSection>
      </div>
    );
  }

  resetAuthorModerationSettingsButton(): Mithril.Children {
    const items = [
      { key: `${prefix}.moderation_enabled`, label: app.translator.trans(`${prefix}.admin.settings.moderation_enabled`) },
      { key: `${prefix}.restore_others`, label: app.translator.trans(`${prefix}.admin.settings.restore_others`) },
      { key: `${prefix}.author_only_enabled`, label: app.translator.trans(`${prefix}.admin.settings.author_only_enabled`) },
      { key: `${prefix}.warning_limit_enabled`, label: app.translator.trans(`${prefix}.admin.settings.warning_limit_enabled`) },
      { key: `${prefix}.warning_threshold`, label: app.translator.trans(`${prefix}.admin.settings.warning_threshold`) },
    ];
    const title = extractText(
      app.translator.trans('core.admin.extension.reset_settings.title_extension', {
        extensionTitle: this.extension.extra['flarum-extension'].title,
      })
    );

    return this.resetButton(items, title, this.extension.id);
  }
}
