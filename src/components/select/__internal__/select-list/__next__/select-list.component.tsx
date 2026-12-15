import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styled, { type CSSObject } from "styled-components";

import {
  PopoverMenu,
  MenuOptionItem,
  MenuActionItem,
  MenuItemLeading,
  MenuItemLabel,
  MenuItemSubtext,
  MenuItemDivider,
  MenuItemHeading,
  type PopoverControlProps,
  type PopoverMenuProps,
} from "../../../../../__internal__/popover-menu";
import Option, { OptionProps } from "../../../option";
import ActionOption from "../../../action-option";
import OptionGroupHeader, {
  OptionGroupHeaderProps,
} from "../../../option-group-header";
import Icon from "../../../../icon";
import Loader from "../../../../loader/__next__";
import ResultsAnnouncement from "../../../../../__internal__/results-announcement/results-announcement.component";
import useLocale from "../../../../../hooks/__internal__/useLocale";
import SelectPortalContext from "../../select-portal.context";
import useModalManager from "../../../../../hooks/__internal__/useModalManager";
import isExpectedOption from "../../utils/is-expected-option";
import useIdPolyfill from "../../../../../hooks/__internal__/useIdPolyfill";
import createSelectedValueMatcher from "../../utils/create-selected-value-matcher";
import useSelectListFilterNavigation from "./use-select-list-filter-navigation";
import highlightMatchingText from "../../../../../__internal__/highlight-matching-text/highlight-matching-text.component";
import useSelectListVirtualization, {
  type SelectVirtualRow,
} from "./use-select-list-virtualization";

const OPEN_LOADING_ANNOUNCEMENT_DELAY = 1000;
const NO_RESULTS_ANNOUNCEMENT_DELAY = 500;

const SelectPopoverMenu = (props: PopoverMenuProps<HTMLInputElement>) => (
  <PopoverMenu<HTMLInputElement> {...props} />
);

const StyledSelectPopoverMenu = styled(SelectPopoverMenu)`
  [data-component="popover-menu-control"] {
    /* Keep the live region inside the control when a parent form scrolls. */
    position: relative;
  }

  [data-element="select-list-wrapper"] {
    /* Keep a page Select beneath an adaptive sidebar's modal backdrop. */
    z-index: var(--adaptiveSidebarModalBackdrop, var(--carbon-zindex-popover));
    /* Nested transformed popovers must not clip the list's own scroll area. */
    max-height: none;
  }

  [data-component="popover-menu-item"] {
    column-gap: 0;
  }

  [aria-selected="true"] [data-role="selected-icon-wrapper"] {
    visibility: inherit;
  }

  [role="listbox"] > li {
    flex-shrink: 0;
  }

  [data-element="menu-item-label-prefix"] {
    padding-right: ${({ size }) =>
      `var(--global-space-comp-${size === "small" ? "2-xs" : "xs"})`};
  }

  [data-element="select-no-results"] {
    padding-inline: var(--global-space-comp-m);
    cursor: default;

    [data-element="menu-item-label"] {
      color: var(--input-dropdown-label-alt);
    }
  }

  [data-component="popover-menu-divider"] {
    margin: 0;
    padding: ${({ size }) =>
      `var(--global-space-comp-${size === "small" ? "xs" : size === "large" ? "m" : "s"}) var(--global-space-comp-m)`};
  }

  [data-component="popover-menu-item-heading"] > [data-element="text"] {
    margin: 0;
    padding-top: var(--global-space-comp-m);
    padding-right: var(--global-space-comp-m);
    padding-bottom: 0;
    padding-left: var(--global-space-comp-xl);
  }
`;

const StyledOptionLeading = styled.span<{
  $size: PopoverMenuProps["size"];
}>`
  display: flex;
  align-items: center;
  gap: ${({ $size }) =>
    `var(--global-space-comp-${$size === "small" ? "xs" : "s"})`};
  padding-right: ${({ $size }) =>
    `var(--global-space-comp-${$size === "small" ? "xs" : "s"})`};
`;

const VirtualOptionRow = styled.li`
  margin: 0;
  padding: 0;
  list-style: none;

  > ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
`;

export interface SelectListOnSelectData {
  /** The id of the selected option */
  id?: string;
  /** The visible text of the selected option */
  text?: string;
  /** The internal value of the selected option */
  value: string | Record<string, unknown>;
}

export interface NextSelectListProps {
  /** id applied to the listbox element (e.g. for aria-controls) */
  id?: string;
  /** id of the element labelling the listbox */
  labelId?: string;
  /** Options (and optional OptionGroupHeaders) to render within the list */
  children?: React.ReactNode;
  /** Whether the list is open */
  open: boolean;
  /** Size of the list items */
  size?: "small" | "medium" | "large";
  /** Maximum list height. Overrides the size-based default when provided */
  maxHeight?: string;
  /** Placement of the list relative to the control */
  placement?: React.ComponentProps<typeof PopoverMenu>["placement"];
  /** The currently selected value, used to render the selected tick */
  selectedValue?: string | Record<string, unknown>;
  /** Selected values in a multi-select. Options remain open after selection. */
  selectedValues?: (string | Record<string, unknown>)[];
  /** Filter options by their visible text. */
  filterText?: string;
  /** Message shown when filtering leaves no options. */
  noResultsMessage?: string;
  /** Renders the control (e.g. the Select textbox) that the list is anchored to */
  popoverControl: (
    ref: Readonly<React.RefObject<HTMLInputElement | null>>,
    props: PopoverControlProps,
  ) => React.ReactNode;
  /** Override the default control element used for positioning */
  controlElement?: HTMLDivElement | HTMLLIElement | null;
  /** Custom styles applied to the control wrapper element */
  controlWrapperStyle?: CSSObject;
  /** Accessible label for the listbox */
  listboxAriaLabel?: string;
  /** A callback for when an option is selected */
  onSelect: (data: SelectListOnSelectData) => void;
  /** A callback for when the list should be closed */
  onClose: (event?: Event, value?: string) => void;
  /** Set this prop to only render the currently-visible options into the DOM. If not used then all options
   * will be in the DOM at all times, which may cause performance problems on very large lists */
  enableVirtualScroll?: boolean;
  /** The number of options to render into the DOM at once, either side of the currently-visible ones.
   * Only used if the `enableVirtualScroll` prop is set. */
  virtualScrollOverscan?: number;
  /** Whether the list may flip to the opposite placement when space is limited. */
  flipEnabled?: boolean;
  /** Callback triggered when the user scrolls to the bottom of the list. */
  onListScrollBottom?: () => void;
  /** When set, Space and Tab confirm the currently-focused option (single-select listbox behaviour). */
  selectOnSpaceAndTab?: boolean;
  /** If true, a loader is displayed in the list. Renders on its own for a general loading state,
   * or below the options for a lazy-loading state. */
  isLoading?: boolean;
}

const isOptionElement = (
  child: React.ReactNode,
): child is React.ReactElement<OptionProps> =>
  React.isValidElement<React.PropsWithChildren<unknown>>(child) &&
  (child.type === Option || child.type === ActionOption);

const isOptionGroupHeaderElement = (
  child: React.ReactNode,
): child is React.ReactElement<OptionGroupHeaderProps> =>
  React.isValidElement<React.PropsWithChildren<unknown>>(child) &&
  child.type === OptionGroupHeader;

interface OptionRow extends SelectVirtualRow {
  option?: React.ReactElement<OptionProps>;
  group?: React.ReactElement<OptionGroupHeaderProps>;
  groupIndex: number;
}

interface OptionGroup {
  key: React.Key;
  header?: React.ReactElement<OptionGroupHeaderProps>;
  rows: OptionRow[];
}

// Retain nested-array and fragment key paths without cloning the supplied options.
const buildOptionGroups = (
  children: React.ReactNode,
  selectedValue: NextSelectListProps["selectedValue"],
) => {
  const groups: OptionGroup[] = [{ key: "ungrouped", rows: [] }];
  const visit = (nodes: React.ReactNode, prefix = "", fallbackIndex = 0) => {
    if (Array.isArray(nodes)) {
      nodes.forEach((node, index) =>
        visit(node, Array.isArray(node) ? `${prefix}${index}:` : prefix, index),
      );
      return;
    }
    React.Children.forEach(nodes, (child) => {
      if (!React.isValidElement<React.PropsWithChildren<unknown>>(child))
        return;
      const key = `${prefix}${child.key === null ? fallbackIndex : `$${child.key}`}`;
      if (child.type === React.Fragment) {
        visit(child.props.children, `${key}/`);
      } else if (isOptionGroupHeaderElement(child)) {
        groups.push({
          key:
            child.props.id === undefined
              ? `key:${key}`
              : `id:${child.props.id}`,
          header: child,
          rows: [],
        });
      } /* istanbul ignore else */ else if (isOptionElement(child)) {
        const group = groups[groups.length - 1];
        group.rows.push({
          key:
            child.props.id === undefined
              ? `key:${key}`
              : `id:${child.props.id}`,
          id: child.props.id,
          option: child,
          group: group.header,
          groupIndex: group.rows.length,
          disabled: child.props.disabled,
          selected: isExpectedOption(child, selectedValue),
        });
      }
    });
  };
  visit(children);
  return groups;
};

const SelectList = ({
  id,
  labelId,
  children,
  open,
  size = "medium",
  maxHeight,
  placement = "bottom",
  selectedValue,
  selectedValues,
  filterText,
  noResultsMessage,
  popoverControl,
  controlElement,
  controlWrapperStyle,
  listboxAriaLabel,
  onSelect,
  onClose,
  enableVirtualScroll = false,
  virtualScrollOverscan = 5,
  flipEnabled = true,
  onListScrollBottom,
  selectOnSpaceAndTab,
  isLoading,
}: NextSelectListProps) => {
  const locale = useLocale();
  const listRef = useRef<HTMLUListElement | null>(null);
  const [listElement, setListElement] = useState<HTMLUListElement | null>(null);
  const modalRef = useRef<HTMLUListElement | null>(null);
  const setListRef = useCallback((element: HTMLUListElement | null) => {
    listRef.current = element;
    setListElement(element);
    // PopoverMenu unmounts the list on close. Retain its identity so the modal
    // manager can remove it from the stack after React clears the DOM ref.
    if (element) modalRef.current = element;
  }, []);
  const resolvedMaxHeight =
    maxHeight ?? `calc(5.5 * var(--global-size-${size.charAt(0)}))`;
  const { renderInPortal } = useContext(SelectPortalContext);

  const handleEscapeKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose(event);
    },
    [onClose],
  );

  useModalManager({
    open,
    closeModal: handleEscapeKey,
    modalRef,
    triggerRefocusOnClose: false,
  });

  const handlePopoverClose = useCallback(
    (event?: Event, value?: string) => {
      // The modal manager closes this list on keyup, after the parent Dialog
      // has had a chance to see that the Select is the topmost modal.
      if (
        event?.type === "keydown" &&
        "key" in event &&
        event.key === "Escape"
      ) {
        return;
      }
      onClose(event, value);
    },
    [onClose],
  );

  useEffect(() => {
    const list = listElement;
    if (!open || !list || !onListScrollBottom) return undefined;

    const handleScroll = () => {
      if (list.scrollHeight - list.scrollTop <= list.clientHeight + 1) {
        onListScrollBottom();
      }
    };

    list.addEventListener("scroll", handleScroll);
    return () => list.removeEventListener("scroll", handleScroll);
  }, [open, onListScrollBottom, listElement]);

  const generatedListId = useIdPolyfill();
  const listId = id ?? `select-list-${generatedListId}`;
  const matchesSelectedValue = useMemo(
    () =>
      selectedValues ? createSelectedValueMatcher(selectedValues) : undefined,
    [selectedValues],
  );
  const groups = useMemo(() => {
    const result = buildOptionGroups(children, selectedValue);
    for (const group of result) {
      group.rows = group.rows
        .filter((row) =>
          !filterText
            ? true
            : row.option?.props.text
                ?.toLowerCase()
                .includes(filterText.toLowerCase()),
        )
        .map((row, groupIndex) => ({
          ...row,
          groupIndex,
          selected: matchesSelectedValue
            ? row.option?.props.value !== undefined &&
              matchesSelectedValue(row.option.props.value)
            : row.selected,
        }));
    }
    return result;
  }, [children, selectedValue, matchesSelectedValue, filterText]);
  const optionCount = groups.reduce(
    (count, group) => count + group.rows.length,
    0,
  );
  const previousOptionCount = useRef(optionCount);
  const previousIsLoading = useRef(false);
  const previousOpen = useRef(open);
  const previousNoResults = useRef(false);
  // TO-DO: Once remaining strings are provided by localisation team remove potential undefined state and optional chaining below.
  const [announcement, setAnnouncement] = useState<string | undefined>("");

  const loadingAnnouncement = locale.select.loadingOptions?.();
  const loadingMoreAnnouncement = locale.select.loadingMoreOptions?.();
  const { newOptions } = locale.select;
  const noResultsAnnouncement =
    filterText && !isLoading && optionCount === 0
      ? (noResultsMessage ?? locale.select.noResultsForTerm(filterText))
      : undefined;
  useEffect(() => {
    if (!open) {
      previousOpen.current = false;
      previousOptionCount.current = optionCount;
      previousIsLoading.current = false;
      previousNoResults.current = false;
      setAnnouncement("");
      return;
    }

    const justOpened = !previousOpen.current;
    previousOpen.current = true;
    let announcementTimer: ReturnType<typeof setTimeout> | undefined;
    const added = optionCount - previousOptionCount.current;
    if (added > 0 && (isLoading || previousIsLoading.current)) {
      // Announce options added while loading or when loading finishes.
      setAnnouncement(newOptions?.(added));
    } else if (isLoading && !previousIsLoading.current) {
      // Announce that loading has started.
      const message =
        optionCount > 0 ? loadingMoreAnnouncement : loadingAnnouncement;
      if (justOpened) {
        announcementTimer = setTimeout(
          () => setAnnouncement(message),
          OPEN_LOADING_ANNOUNCEMENT_DELAY,
        );
      } else {
        setAnnouncement(message);
      }
    } else if (noResultsAnnouncement) {
      // Announce only after the user pauses typing so rapid updates are not interrupted.
      announcementTimer = setTimeout(
        () => setAnnouncement(noResultsAnnouncement),
        NO_RESULTS_ANNOUNCEMENT_DELAY,
      );
    } else if (previousNoResults.current) {
      setAnnouncement("");
    } else if (!isLoading && previousIsLoading.current) {
      // Clear the loading message if no options were added.
      setAnnouncement((current) =>
        current === loadingAnnouncement || current === loadingMoreAnnouncement
          ? ""
          : current,
      );
    }

    // Save these values to compare with the next update.
    previousOptionCount.current = optionCount;
    previousIsLoading.current = !!isLoading;
    previousNoResults.current = !!noResultsAnnouncement;
    return () => clearTimeout(announcementTimer);
  }, [
    open,
    optionCount,
    isLoading,
    loadingAnnouncement,
    loadingMoreAnnouncement,
    newOptions,
    noResultsAnnouncement,
  ]);

  const rows = useMemo<OptionRow[]>(
    () => [
      ...groups.flatMap((group) => group.rows),
      ...(isLoading
        ? [
            {
              key: "select-list-loader",
              disabled: true,
              isLoader: true,
              groupIndex: 0,
            },
          ]
        : []),
    ],
    [groups, isLoading],
  );
  const virtualizationEnabled = enableVirtualScroll && rows.length > 0;
  const virtualization = useSelectListVirtualization({
    rows,
    open,
    enabled: virtualizationEnabled,
    filterText,
    overscan: virtualScrollOverscan,
    listRef,
    listId,
    selectOnSpaceAndTab,
    onClose,
    multiselect: !!selectedValues,
  });

  const filterNavigationEnabled =
    !virtualizationEnabled &&
    (filterText !== undefined || selectedValues !== undefined);
  const filterNavigation = useSelectListFilterNavigation({
    enabled: filterNavigationEnabled,
    open,
    filterText,
    rows,
    listRef,
    listElement,
    multiselect: !!selectedValues,
    selectOnSpaceAndTab,
    onClose: handlePopoverClose,
  });

  const renderOption = (
    row: OptionRow,
    virtualProps?: ReturnType<typeof virtualization.optionProps>,
    positionProps?: {
      "data-index": number;
      measureElement: React.RefCallback<HTMLLIElement>;
      style: React.CSSProperties;
    },
  ) => {
    const { option, key } = row;
    if (!option) {
      return (
        <MenuOptionItem
          key={key}
          disabled
          aria-hidden="true"
          {...positionProps}
        >
          <Loader
            loaderType="ring"
            size={size}
            data-role="select-list-loader"
          />
        </MenuOptionItem>
      );
    }
    const isAction = option.type === ActionOption;
    const {
      value,
      text,
      children: optionChildren,
      disabled,
      leading,
      prefix,
      subtext,
      divider,
      id: optionId,
      // These props either belong to the legacy Option implementation or
      // are owned by the listbox/menu item rendered in its place.
      borderColor: _borderColor,
      fill: _fill,
      inert: _inert,
      index: _index,
      onClick: optionOnClick,
      onSelect: _onSelect,
      role: _role,
      variant: _variant,
      "aria-disabled": _ariaDisabled,
      "aria-selected": _ariaSelected,
      ...optionHtmlProps
    } = option.props;

    const { selected } = row;
    const label = optionChildren ?? text;
    const renderedLabel =
      filterText && typeof label === "string"
        ? highlightMatchingText(label, filterText, size)
        : label;

    const Item = isAction ? MenuActionItem : MenuOptionItem;
    const menuItem = (
      <Item
        key={row.key}
        id={optionId}
        {...optionHtmlProps}
        data-select-action={isAction || undefined}
        {...virtualProps}
        {...positionProps}
        disabled={disabled}
        selected={selected}
        onClick={() => {
          if (disabled || !value) return;

          if (optionOnClick) {
            optionOnClick(value);
            onClose(undefined, typeof value === "string" ? value : undefined);
            return;
          }

          onSelect({ id: optionId, text, value });
          if (!selectedValues) {
            onClose(undefined, typeof value === "string" ? value : undefined);
          }
        }}
      >
        <MenuItemLeading selectedIcon={selected}>
          {leading && (
            <StyledOptionLeading $size={size}>{leading}</StyledOptionLeading>
          )}
        </MenuItemLeading>
        <MenuItemLabel prefix={prefix}>{renderedLabel}</MenuItemLabel>
        {subtext && <MenuItemSubtext>{subtext}</MenuItemSubtext>}
      </Item>
    );

    if (!divider) {
      return menuItem;
    }

    return [menuItem, <MenuItemDivider key={`${row.key}-divider`} />];
  };

  const renderGroup = (
    header: React.ReactElement<OptionGroupHeaderProps>,
    items: React.ReactNode,
    index: number,
    key: React.Key,
  ) => {
    const {
      label,
      icon,
      id: headerId,
      style,
      children: headingContent,
      "data-element": dataElement,
      "data-role": dataRole,
    } = header.props;
    return (
      <MenuItemHeading
        key={key}
        id={index === 0 ? headerId : undefined}
        style={index === 0 ? style : undefined}
        data-element={index === 0 ? dataElement : undefined}
        data-role={index === 0 ? dataRole : undefined}
        text={label ?? ""}
        icon={icon ? <Icon type={icon} /> : undefined}
        headingContent={headingContent}
        semanticGroup
        visuallyHiddenHeading={index > 0}
      >
        {items}
      </MenuItemHeading>
    );
  };

  const listContent = virtualizationEnabled
    ? [
        ...virtualization.virtualItems.map((item) => {
          const row = rows[item.index];
          const style: React.CSSProperties = {
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            transform: `translateY(${item.start}px)`,
          };
          const optionProps = row.isLoader
            ? undefined
            : virtualization.optionProps(item.index);
          if (!row.group && !row.option?.props.divider) {
            return renderOption(row, optionProps, {
              "data-index": item.index,
              measureElement: virtualization.measureElement,
              style: { ...row.option?.props.style, ...style },
            });
          }
          const option = renderOption(row, optionProps);
          return (
            <VirtualOptionRow
              key={item.key}
              role="presentation"
              data-index={item.index}
              ref={virtualization.measureElement}
              style={style}
            >
              {row.group ? (
                renderGroup(row.group, option, row.groupIndex, row.key)
              ) : (
                <ul role="presentation">{option}</ul>
              )}
            </VirtualOptionRow>
          );
        }),
        // Absolutely positioned options need an in-flow spacer to establish the scroll range.
        <li
          key="virtual-scroll-spacer"
          data-role="virtual-scroll-spacer"
          role="presentation"
          aria-hidden="true"
          style={{
            display: "block",
            height: virtualization.virtualHeight,
            margin: 0,
            padding: 0,
            listStyle: "none",
            pointerEvents: "none",
          }}
        />,
      ]
    : [
        ...groups.flatMap((group) => {
          const options = group.rows.map((row) => renderOption(row));
          return group.header
            ? [renderGroup(group.header, options, 0, group.key)]
            : options;
        }),
        ...(isLoading ? [renderOption(rows[rows.length - 1])] : []),
        ...(noResultsAnnouncement
          ? [
              <MenuOptionItem
                key="no-results"
                data-element="select-no-results"
                disabled
              >
                <MenuItemLabel>{noResultsAnnouncement}</MenuItemLabel>
              </MenuOptionItem>,
            ]
          : []),
      ];

  return (
    <StyledSelectPopoverMenu
      disablePortal={!renderInPortal}
      data-role="select-list-popover-menu"
      open={open}
      size={size}
      maxHeight={resolvedMaxHeight}
      placement={placement}
      id={listId}
      controlElement={controlElement}
      clickAwayWithinReference={!!controlElement}
      controlWrapperStyle={controlWrapperStyle}
      listboxAriaLabelledBy={labelId}
      listboxAriaLabel={listboxAriaLabel}
      listboxAriaMultiselectable={!!selectedValues}
      listRef={setListRef}
      onClose={handlePopoverClose}
      popoverControl={(ref, controlProps) => (
        <>
          {popoverControl(ref, controlProps)}
          <ResultsAnnouncement
            announcement={announcement}
            announcementKey={noResultsAnnouncement ? filterText : optionCount}
            delay={0}
          />
        </>
      )}
      wrapItems={false}
      onListKeyDown={
        virtualizationEnabled
          ? virtualization.handleVirtualKeyDown
          : filterNavigationEnabled
            ? filterNavigation.handleKeyDown
            : undefined
      }
      activeDescendant={
        virtualizationEnabled
          ? virtualization.activeDescendant
          : filterNavigationEnabled
            ? filterNavigation.activeDescendant
            : undefined
      }
      listStyle={
        virtualizationEnabled
          ? {
              display: "block",
              position: "relative",
              height: virtualization.virtualHeight,
            }
          : undefined
      }
      flipEnabled={flipEnabled}
      hideWhenReferenceHidden
      selectOnSpaceAndTab={selectOnSpaceAndTab}
      enablePageNavigation
      focusSelectedOnOpen
      highlightSelectedOption
      // The legacy SelectList was positioned beneath a fixed backdrop, so its
      // flip boundary was the viewport rather than an overflowing parent such
      // as FlatTable. Preserve that behaviour for SimpleSelect.
      popoverStrategy="fixed"
      menuWrapperDataElement="select-list-wrapper"
      listTabIndex={-1}
    >
      {listContent}
    </StyledSelectPopoverMenu>
  );
};

export default SelectList;
