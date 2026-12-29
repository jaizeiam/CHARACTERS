# Real page structure and known traps

Seen by console scan in 2026-12. Selectors say what exists; only the structure says what can be moved.

## Tree
```
.profile-page-flex
  .pp-uc-background
    .profile-background-box-1, -2, -3
    .profile-info-wrapper-box > .profile-info-stack
      [class*=_root_]                theme toggle, owner view only
      .profile-info-hstack
        .pp-uc-avatar-container > img.pp-uc-avatar
        .profile-info-stack-inner > h2.pp-uc-title, .pp-uc-followers-count, .profile-badges, .pp-uc-member-since
      button                         owner view only
      .pp-uc-about-me                holds the user's style block and bio HTML
      [class*=_actions_] > [class*=_actionsRow_]   follow and options
  .profile-page-container-flex > #profile-tabs
    .pp-tabs-wrapper > button.pp-tabs-button, .pp-tabs-indicator
    .pp-tabs-panels
      .character-list-pagination-flex
        .character-list-pagination-box          holds .pp-pg-total
        .profile-filters-flex-outer > .profile-filters-flex-inner
          .profile-filters-flex-inner-hassearchfilter    search input
          button.pp-fl-filter-button
          .profile-filters-flex-inner-onorderchanged     sort select
      .pp-cc-list-container                     grid of cards

.pp-cc-wrapper
  .pp-cc-gradient-1, -2, -3
  .profile-character-card-stack
    a.profile-character-card-stack-link-component
      .profile-character-card-stack-link-component-box > .pp-cc-name
      .profile-character-card-stats-box          ribbon and .pp-cc-chats
      .profile-character-card-avatar-aspect-ratio > img.pp-cc-avatar
    a.profile-character-card-creator-name-link
    .profile-character-card-description-box
    .pp-cc-star-line
    .pp-cc-tags > ul > li
    [class*=_tokensBox]                         p.pp-cc-tokens-count
```

## Traps that cost a round each
- **Owner and visitor views differ.** The theme toggle and one button are missing for visitors, so `:first-child` hit the channel row instead. Target by class.
- **Token box:** use `[class*=_tokensBox]`. A guessed `-tokens-box` class matched nothing.
- **Decorated cards** have extra children in the stack. Hide them with `.profile-character-card-stack > :not(a):not(.pp-cc-tags):not([class*=_tokensBox])`, and say so.
- **Tabs resist overrides.** A gray box survived normal `!important` rules until the selector was `#profile-tabs#profile-tabs#profile-tabs button.pp-tabs-button.pp-tabs-button`, including `[aria-selected]`. There can be more tabs (chats, scripts).
- **Sort select** has its own width; give its wrapper and children a fixed width and `min-width:0`, or it covers the filter button.
- **Follow and options:** `position:absolute` on `.pp-uc-options-menu` with right padding on the actions box puts them side by side.

## Layout techniques that worked
- Reorder the header: make `.profile-info-stack` a wrapping flex row, set `.pp-uc-about-me` and your wrapper div to `display:contents`, then use `order` on your HTML blocks and the site's blocks.
- Horizontal cards: grid on the card stack, `display:contents` on the link, place thumbnail in column 1.
- Featured card: `.pp-cc-list-container > :first-child` spanning `1 / -1`. It follows the current sort, so a label like NEWEST is only right on Latest.
- Wide screens: `@media (min-width:700px)`.
- Labels and a tick: `::before` / `::after` content.
- Opening animation: `position:fixed` overlay, `pointer-events:none`, hidden by default and shown only by its keyframes.
