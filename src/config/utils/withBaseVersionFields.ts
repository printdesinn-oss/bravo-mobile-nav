import type { Fields } from "@puckeditor/core";

type TProps = { version?: string };

type TResolveFields<TVersionProps extends TProps> = (params: {
  props: TVersionProps;
  lastFields: Fields;
}) => Promise<Fields>;

type TWithBaseVersionFieldsParams<TVersionProps extends TProps> = {
  resolveFields: TResolveFields<TVersionProps>;
  versionId: TVersionProps["version"];
  baseVersionId: TVersionProps["version"];
};

/**
 * V3 reuses the settings of V2. With V3 selected the builder must still show and save the V2 settings, so an editor
 * does not fill them in again and the desktop does not change.
 */
export const withBaseVersionFields =
  <TVersionProps extends TProps>({
    resolveFields,
    versionId,
    baseVersionId
  }: TWithBaseVersionFieldsParams<TVersionProps>): TResolveFields<TVersionProps> =>
  ({ props, lastFields }) =>
    resolveFields({
      props: props.version === versionId ? { ...props, version: baseVersionId } : props,
      lastFields
    });
