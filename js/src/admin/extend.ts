import app from 'flarum/admin/app';
import isExtensionEnabled from 'flarum/admin/utils/isExtensionEnabled';
import Extend from 'flarum/common/extenders';
import extractText from 'flarum/common/utils/extractText';
import commonExtend from '../common/extend';
import AuthorModerationPage from './components/AuthorModerationPage';

const EXTENSION_ID = 'huseyinfiliz-author-moderation';

const settingLink = (tab: string) => app.route('extension', { id: EXTENSION_ID, tab });

const MODERATION_PERMISSIONS: [string, string, string, number][] = [
  ['discussion.authorModerationEditPosts', 'edit_posts', 'fas fa-pen', 100],
  ['discussion.authorModerationHidePosts', 'hide_posts', 'fas fa-trash', 90],
  ['discussion.authorModerationRestorePosts', 'restore_posts', 'fas fa-reply', 80],
  ['discussion.authorModerationRename', 'rename', 'fas fa-heading', 70],
  ['discussion.authorModerationHide', 'hide_discussion', 'fas fa-trash', 60],
  ['discussion.authorModerationRestore', 'restore_discussion', 'fas fa-reply', 50],
  ['huseyinfiliz-author-moderation.exempt', 'exempt', 'fas fa-shield-alt', 40],
  ['discussion.authorModerationJournal', 'author_only', 'fas fa-user-pen', 30],
  ['discussion.manageAuthorOnly', 'manage_author_only', 'fas fa-user-shield', 20],
  ['huseyinfiliz-author-moderation.replyInAuthorOnly', 'reply_author_only', 'fas fa-comment', 10],
];

const adminExtender = new Extend.Admin().page(AuthorModerationPage);

for (const [permission, label, icon, priority] of MODERATION_PERMISSIONS) {
  adminExtender.permission(
    () => ({
      permission,
      label: app.translator.trans(`${EXTENSION_ID}.admin.permissions.${label}`),
      icon,
    }),
    'moderate',
    priority
  );
}

adminExtender
  .permission(
    () =>
      isExtensionEnabled('flarum-lock')
        ? {
            permission: 'discussion.authorModerationLock',
            label: app.translator.trans(`${EXTENSION_ID}.admin.permissions.lock`),
            icon: 'fas fa-lock',
          }
        : null,
    'moderate',
    45
  )
  .generalIndexItems('settings', () => [
    {
      id: `${EXTENSION_ID}.moderation_enabled`,
      label: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.moderation_enabled`)),
      help: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.moderation_enabled_help`)),
      link: settingLink('moderation'),
    },
    {
      id: `${EXTENSION_ID}.restore_others`,
      label: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.restore_others`)),
      help: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.restore_others_help`)),
      link: settingLink('moderation'),
    },
    {
      id: `${EXTENSION_ID}.author_only_enabled`,
      label: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.author_only_enabled`)),
      help: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.author_only_enabled_help`)),
      link: settingLink('author_only'),
    },
    {
      id: `${EXTENSION_ID}.warning_limit_enabled`,
      label: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.warning_limit_enabled`)),
      help: extractText(app.translator.trans(`${EXTENSION_ID}.admin.warning_help`)),
      link: settingLink('eligibility'),
    },
    {
      id: `${EXTENSION_ID}.warning_threshold`,
      label: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.warning_threshold`)),
      help: extractText(app.translator.trans(`${EXTENSION_ID}.admin.settings.warning_threshold_help`)),
      link: settingLink('eligibility'),
    },
  ]);

export default [...commonExtend, adminExtender];
