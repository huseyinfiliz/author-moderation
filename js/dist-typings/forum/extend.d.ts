declare module 'flarum/common/models/Discussion' {
    export default interface Discussion {
        isAuthorOnly(): boolean;
        authorOnlyActive(): boolean;
        canManageAuthorOnly(): boolean;
    }
}
declare const _default: import("flarum/common/extenders/Model").default[];
export default _default;
