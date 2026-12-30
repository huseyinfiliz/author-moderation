import Extend from 'flarum/common/extenders';
import Discussion from 'flarum/common/models/Discussion';
import commonExtend from '../common/extend';

declare module 'flarum/common/models/Discussion' {
  export default interface Discussion {
    isAuthorOnly(): boolean;
    authorOnlyActive(): boolean;
    canManageAuthorOnly(): boolean;
  }
}

export default [
  ...commonExtend,

  new Extend.Model(Discussion)
    .attribute<boolean, boolean | null | undefined>('isAuthorOnly', Boolean)
    .attribute<boolean, boolean | null | undefined>('authorOnlyActive', Boolean)
    .attribute<boolean, boolean | null | undefined>('canManageAuthorOnly', Boolean),
];
