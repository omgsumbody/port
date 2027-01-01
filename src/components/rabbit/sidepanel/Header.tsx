import { Fragment } from "react";
import { Line } from "./icons";
import c from "./panel.module.css";

/*
 * SidepanelHeader with SidepanelTitle in it, in the three variants it has. Like the panel it is only looked at here, and what the
 * documentation points at has a name in data-at.
 */

type Size = "normal" | "onscroll" | "extended";
export type HeaderProps = {
  type: Size;
  eyebrow?: string;
  title: string;
  /** What stands there while the title is empty. */
  placeholder?: string;
  avatar?: string;
  breadcrumb?: string[];
  tags?: string[];
  state?: "hover" | "focus";
};

const TYPE = { normal: c.titleLg, onscroll: c.titleSm, extended: c.titleMd };

function SidepanelTitle({ title, placeholder, avatar, size, state }: Pick<HeaderProps, "title" | "placeholder" | "avatar" | "state"> & { size: Size }) {
  return (
    <div className={`${c.title} ${TYPE[size]}`} data-at="field" data-size={size} data-state={state}>
      {avatar && (
        <span className={c.avatar} data-at="avatar">
          {avatar}
        </span>
      )}
      <span data-at="title" data-empty={title ? undefined : ""}>
        {title || placeholder}
      </span>
    </div>
  );
}

const Control = ({ is, at }: { is: "left" | "right" | "more"; at: string }) => (
  <span className={c.control} data-is={at} data-at={at}>
    <Line is={is} />
  </span>
);

export default function SidepanelHeader({ type, eyebrow, breadcrumb = [], tags = [], ...title }: HeaderProps) {
  if (type === "extended") {
    return (
      <div className={c.header} data-type={type} data-at="header">
        <div className={c.row}>
          <Control is="left" at="back" />
          <div className={c.stack}>
            <div className={`${c.crumbs} ${c.label}`} data-at="crumbs">
              {breadcrumb.map((crumb, i) => (
                <Fragment key={crumb}>
                  {i > 0 && (
                    <span data-at={`separator ${i}`}>
                      <Line is="right" />
                    </span>
                  )}
                  <span className={i < breadcrumb.length - 1 ? c.crumb : `${c.current} ${c.labelStrong}`} data-at={`crumb ${i + 1}`}>
                    {crumb}
                  </span>
                </Fragment>
              ))}
            </div>
            <SidepanelTitle size={type} {...title} />
          </div>
          <Control is="more" at="more" />
        </div>
      </div>
    );
  }
  return (
    <div className={c.header} data-type={type} data-at="header">
      <div className={`${c.row} ${c.top}`} data-at="top">
        <span className={c.label}>
          <span data-at="eyebrow">{eyebrow}</span>
        </span>
        <span className={c.nav}>
          <Control is="left" at="previous" />
          <Control is="right" at="next" />
        </span>
      </div>
      <div className={c.row} data-at="row">
        <SidepanelTitle size={type} {...title} />
        {/* Only the collapsed header has them. */}
        {type === "onscroll" &&
          tags.map((tag) => (
            <span key={tag} className={`${c.tag} ${c.label}`} data-at="tag">
              {tag}
            </span>
          ))}
        <Control is="more" at="more" />
      </div>
    </div>
  );
}
