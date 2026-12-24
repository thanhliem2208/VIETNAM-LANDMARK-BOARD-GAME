import { achievements, achievementProgress, avatars, collectionSets, customBuildingRank, dailyCoins, diceSkins, equipment, highRollChance, pets, purchaseRequirement, ranks, welcomeCoins } from './equipment.ts';
import type { Avatar, DiceSkin, EquipmentKind, Pet, Profile } from './equipment.ts';

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const format = new Intl.NumberFormat('vi-VN');

export function mountPortal(onPage: (route: string) => void, onProfile: (profile: Profile | null) => void) {
  const form = el<HTMLFormElement>('auth-form');
  const display = el<HTMLInputElement>('auth-display');
  const password = el<HTMLInputElement>('auth-password');
  const submit = el<HTMLButtonElement>('auth-submit');
  const switchMode = el<HTMLAnchorElement>('auth-switch');
  const account = el<HTMLAnchorElement>('portal-account');
  const wallet = el('wardrobe-wallet');
  const items = el('wardrobe-items');
  const setsContainer = el('collection-sets');
  const setsCount = el('sets-count');
  const achievementList = el('achievement-list');
  const achievementsCount = el('achievements-count');
  const themes = el('equipment-themes');
  const notice = el('portal-notice');
  const showcaseDialog = el<HTMLDialogElement>('showcase-dialog');
  const showcaseCanvas = el<HTMLCanvasElement>('showcase-canvas');
  const showcaseAction = el<HTMLButtonElement>('showcase-action');
  const showcaseRoll = el<HTMLButtonElement>('showcase-roll');
  const showcaseHint = el('showcase-hint');
  let profile: Profile | null = null;
  let kind: EquipmentKind = 'avatar';
  let selectedTheme = '';
  let selectedSet = '';
  let mode = 'register';
  let afterLogin = 'home';
  let ready = false;
  let pending = false;
  let showcaseCtrl: { dispose: () => void; roll: () => number } | undefined;
  let showcaseItem: Avatar | DiceSkin | Pet | null = null;
  let previewObserver: IntersectionObserver | undefined;
  let previewRequest = 0;
  const activeRoute = () => location.hash.slice(1);
  const message = (content: string) => { notice.textContent = content; };

  el('avatar-count').textContent = String(avatars.length);
  el('dice-count').textContent = String(diceSkins.length);
  el('pet-count').textContent = String(pets.length);

  async function request<T = Profile | null>(route: string, body?: object): Promise<T> {
    const url = import.meta.env.MODE === 'byethost' ? './api/index.php?account=' + route : './api/account/' + route;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    if (!response.headers.get('content-type')?.includes('application/json')) throw Error('Máy chủ tài khoản chưa hoạt động.');
    const data = await response.json();
    if (response.status === 401 && profile) {
      apply(null);
      history.replaceState(null, '', '#login');
      navigate();
    }
    if (!response.ok) throw Error(data.message);
    return data as T;
  }

  function itemActionState(item: Avatar | DiceSkin | Pet, itemKind: EquipmentKind) {
    const owned = Boolean(profile?.owned.includes(item.id));
    const equipped = profile?.[itemKind] === item.id;
    const canAfford = (profile?.coins ?? 0) >= item.price;
    const requirement = !owned
      ? purchaseRequirement(itemKind, item.rank, profile?.owned ?? [], { wins: profile?.wins ?? 0, matches: profile?.matches ?? 0 })
      : null;
    const locked = Boolean(requirement && !requirement.met);
    const label = equipped
      ? 'Đang sử dụng'
      : owned
        ? 'Trang bị ngay'
        : locked
          ? 'Chưa đủ ĐK'
          : item.price
            ? 'Mua · ' + format.format(item.price) + ' xu'
            : 'Miễn phí';
    return { owned, equipped, canAfford, locked, requirement, label, disabled: equipped || (Boolean(profile) && !owned && (locked || !canAfford)) };
  }

  function kindOf(item: Avatar | DiceSkin | Pet): EquipmentKind {
    return 'form' in item ? 'avatar' : 'petForm' in item ? 'pet' : 'dice';
  }

  function syncShowcaseAction() {
    if (!showcaseItem || !showcaseDialog.open) return;
    const itemKind = kindOf(showcaseItem);
    const state = itemActionState(showcaseItem, itemKind);
    showcaseAction.textContent = state.label;
    showcaseAction.disabled = state.disabled;
    showcaseAction.className = 'button showcase-dialog__action'
      + (state.equipped ? ' equipment-card__action--equipped' : state.owned || !profile ? ' button--primary' : '');
  }

  function apply(value: Profile | null) {
    profile = value;
    account.textContent = profile ? (profile.displayName || profile.name) : 'Đăng nhập';
    account.href = profile ? '#equipment' : '#login';
    onProfile(profile);
    if (profile && activeRoute() === 'equipment') renderEquipment();
    syncShowcaseAction();
  }

  async function preview(root: HTMLElement) {
    const requestId = ++previewRequest;
    previewObserver?.disconnect();
    previewObserver = undefined;
    const images = root.querySelectorAll<HTMLImageElement>('.equipment-card__image');
    if (!images.length) {
      previewObserver = undefined;
      return;
    }
    try {
      const { equipmentPreview } = await import('./previews.ts');
      if (requestId !== previewRequest) return;
      const load = (image: HTMLImageElement) => {
        if (!image.isConnected || image.hasAttribute('src') || image.dataset.loading === 'true') return;
        const item = [...avatars, ...diceSkins, ...pets].find(entry => entry.id === image.dataset.item);
        if (!item) return;
        image.dataset.loading = 'true';
        image.src = equipmentPreview(item);
        image.hidden = false;
      };
      if ('IntersectionObserver' in window) {
        previewObserver = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting || !(entry.target instanceof HTMLImageElement)) continue;
            previewObserver?.unobserve(entry.target);
            load(entry.target);
          }
        }, { rootMargin: '300px' });
        for (const image of images) previewObserver.observe(image);
      } else {
        for (const image of images) load(image);
      }
    } catch {}
  }

  async function openShowcase(id: string) {
    const item = [...avatars, ...diceSkins, ...pets].find(entry => entry.id === id);
    if (!item) return;
    showcaseItem = item;
    el('showcase-title').textContent = item.name;
    el('showcase-rank').textContent = ranks[item.rank];
    el('showcase-theme').textContent = item.theme;
    showcaseDialog.dataset.rank = String(item.rank);
    showcaseDialog.style.setProperty('--item-color', item.color);
    showcaseRoll.hidden = kindOf(item) !== 'dice';
    showcaseHint.textContent = 'Kéo để xoay 360°';
    syncShowcaseAction();
    showcaseCtrl?.dispose();
    showcaseCtrl = undefined;
    showcaseDialog.showModal();
    try {
      const { mountShowcase } = await import('./previews.ts');
      if (showcaseDialog.open && showcaseItem?.id === item.id) {
        showcaseCtrl = mountShowcase(showcaseCanvas, item);
      }
    } catch {}
  }

  function renderEquipment() {
    el('show-avatars').setAttribute('aria-pressed', String(kind === 'avatar'));
    el('show-dice').setAttribute('aria-pressed', String(kind === 'dice'));
    el('show-pets').setAttribute('aria-pressed', String(kind === 'pet'));
    themes.querySelectorAll<HTMLButtonElement>('.wardrobe__theme').forEach(btn => {
      btn.setAttribute('aria-pressed', String((btn.dataset.theme ?? '') === selectedTheme));
    });
    wallet.innerHTML = profile
      ? '<div class="wardrobe__balance"><span class="wardrobe__balance-label">' + profile.wins + ' thắng · ' + profile.matches + ' trận</span><strong class="wardrobe__coins">' + format.format(profile.coins) + ' Xu Di Sản</strong></div>'
        + '<button class="button' + (profile.daily ? ' button--primary' : '') + ' wardrobe__daily" type="button" data-wallet="daily"' + (!profile.daily ? ' disabled' : '') + '>' + (profile.daily ? 'Nhận +' + dailyCoins + ' xu' : 'Đã nhận hôm nay') + '</button>'
        + '<button class="button wardrobe__logout" type="button" data-wallet="logout">Đăng xuất</button>'
      : '<a class="button button--primary" href="#register">Tạo tài khoản nhận ' + welcomeCoins + ' xu</a>';

    const ownedIds = new Set(profile?.owned ?? []);
    let unlockedSets = 0;
    setsContainer.innerHTML = collectionSets.map(set => {
      const members: string[] = [...set.avatars, ...set.dice, ...set.pets];
      const ownedCount = members.filter(id => ownedIds.has(id)).length;
      const done = ownedCount === members.length;
      const active = selectedSet === set.id;
      if (done) unlockedSets++;
      return '<button class="set-card' + (done ? ' set-card--unlocked' : '') + (active ? ' set-card--active' : '') + '" type="button" data-set="' + set.id + '" aria-pressed="' + active + '" style="--set-color:' + set.color + '">'
        + '<div class="set-card__top">'
        + '<strong class="set-card__name">' + set.name + '</strong>'
        + '<span class="set-card__badge">' + (done ? 'Đã mở khóa' : ownedCount + '/' + members.length) + '</span>'
        + '</div>'
        + '<span class="set-card__reward">' + set.title + (active ? ' · Đang lọc' : '') + '</span>'
        + '<progress class="set-card__bar" max="' + members.length + '" value="' + ownedCount + '"></progress>'
        + '</button>';
    }).join('');
    const activeSetObj = collectionSets.find(entry => entry.id === selectedSet);
    setsCount.textContent = activeSetObj
      ? 'Đang xem: ' + activeSetObj.name + ' · Bấm lại để xem tất cả'
      : unlockedSets + '/' + collectionSets.length + ' bộ hoàn thành';

    const claimed = new Set(profile?.claimedAchievements ?? []);
    const achStats = { wins: profile?.wins ?? 0, matches: profile?.matches ?? 0, owned: profile?.owned.length ?? 0 };
    let claimedCount = 0;
    achievementList.innerHTML = achievements.map(item => {
      const progress = achievementProgress(item, achStats);
      const isClaimed = claimed.has(item.id);
      if (isClaimed) claimedCount++;
      const badgeText = isClaimed ? 'Đã nhận' : progress.done ? 'Nhận +' + item.reward + ' xu' : progress.current + '/' + item.target;
      return '<div class="set-card' + (isClaimed ? ' set-card--unlocked' : progress.done ? ' set-card--active' : '') + '" style="--set-color:' + (isClaimed ? '#70dfa9' : '#f3c679') + '">'
        + '<div class="set-card__top">'
        + '<strong class="set-card__name">' + item.name + '</strong>'
        + (progress.done && !isClaimed && profile
          ? '<button class="button button--primary" type="button" data-claim="' + item.id + '">' + badgeText + '</button>'
          : '<span class="set-card__badge">' + badgeText + '</span>')
        + '</div>'
        + '<span class="set-card__reward">' + item.desc + ' · Thưởng ' + item.reward + ' xu</span>'
        + '<progress class="set-card__bar" max="' + item.target + '" value="' + progress.current + '"></progress>'
        + '</div>';
    }).join('');
    achievementsCount.textContent = claimedCount + '/' + achievements.length + ' đã nhận';

    const byTier = (a: Avatar | DiceSkin | Pet, b: Avatar | DiceSkin | Pet) => a.rank - b.rank || a.price - b.price;
    const renderCard = (item: Avatar | DiceSkin | Pet) => {
      const itemKind = kindOf(item);
      const state = itemActionState(item, itemKind);
      const isAvatar = itemKind === 'avatar';
      const isPet = itemKind === 'pet';
      const perk = isAvatar
        ? (item.rank >= customBuildingRank ? 'Nhà riêng 3D' : '')
        : isPet
          ? 'Đồng hành theo nhân vật'
          : ('Tỉ lệ 5–6: ' + highRollChance(item.rank) + '%');
      return '<article class="equipment-card equipment-card--rank-' + item.rank
        + (state.equipped ? ' equipment-card--equipped' : '')
        + (state.owned ? ' equipment-card--owned' : '')
        + (isAvatar ? ' equipment-card--avatar' : isPet ? ' equipment-card--pet' : ' equipment-card--dice')
        + '" style="--item-color:' + item.color + '">'
        + '<button class="equipment-card__art" type="button" data-preview="' + item.id + '" aria-label="Xem 3D ' + item.name + '">'
        + '<span class="equipment-card__glow" aria-hidden="true"></span>'
        + '<span class="equipment-card__pedestal" aria-hidden="true"></span>'
        + '<span class="equipment-card__rank">' + ranks[item.rank] + '</span>'
        + (state.equipped ? '<span class="equipment-card__status">Đang dùng</span>' : '')
        + '<img class="equipment-card__image" data-item="' + item.id + '" alt="" hidden>'
        + '<span class="equipment-card__inspect" aria-hidden="true">360°</span>'
        + '</button>'
        + '<div class="equipment-card__info">'
        + '<div class="equipment-card__meta">'
        + '<h2 class="equipment-card__name">' + item.name + '</h2>'
        + '<span class="equipment-card__theme">' + item.theme + '</span>'
        + '</div>'
        + (perk ? '<span class="equipment-card__perk">' + perk + '</span>' : '')
        + (state.requirement
          ? '<div class="equipment-card__reqs">' + state.requirement.checks.map(check =>
            '<span class="equipment-card__req' + (check.met ? ' equipment-card__req--met' : '') + '">' + check.text + '</span>',
          ).join('') + '</div>'
          : '')
        + '<button class="button equipment-card__action'
        + (state.equipped ? ' equipment-card__action--equipped' : state.owned || (!profile && !state.locked) ? ' equipment-card__action--ready' : '')
        + '" type="button" data-item="' + item.id + '"' + (state.disabled ? ' disabled' : '') + '>' + state.label + '</button>'
        + '</div></article>';
    };

    if (activeSetObj) {
      const setGroups: Array<{ title: string; list: (Avatar | DiceSkin | Pet)[] }> = [
        {
          title: 'Nhân vật',
          list: activeSetObj.avatars
            .map(id => avatars.find(entry => entry.id === id))
            .filter((entry): entry is Avatar => Boolean(entry))
            .sort(byTier),
        },
        {
          title: 'Xúc xắc',
          list: activeSetObj.dice
            .map(id => diceSkins.find(entry => entry.id === id))
            .filter((entry): entry is DiceSkin => Boolean(entry))
            .sort(byTier),
        },
        {
          title: 'Linh thú',
          list: activeSetObj.pets
            .map(id => pets.find(entry => entry.id === id))
            .filter((entry): entry is Pet => Boolean(entry))
            .sort(byTier),
        },
      ].filter(group => group.list.length > 0);
      items.classList.add('wardrobe__items--grouped');
      items.innerHTML = setGroups.map(group =>
        '<section class="wardrobe__group">'
        + '<div class="wardrobe__group-header">'
        + '<h3 class="wardrobe__group-title">' + group.title + '</h3>'
        + '<span class="wardrobe__group-count">' + group.list.length + '</span>'
        + '</div>'
        + '<div class="wardrobe__group-grid">' + group.list.map(renderCard).join('') + '</div>'
        + '</section>'
      ).join('');
    } else {
      items.classList.remove('wardrobe__items--grouped');
      const list = [...equipment[kind]]
        .filter(item => !selectedTheme || item.theme === selectedTheme)
        .sort(byTier);
      items.innerHTML = list.map(renderCard).join('');
    }
    if (activeRoute() === 'equipment') void preview(items);
  }

  function destination(route: string) {
    return /^(equipment|setup|wager|play(?:\?room(?:=[A-Fa-f0-9]{8})?)?)$/.test(route) ? route : 'home';
  }

  function navigate() {
    if (!ready) return;
    let route = activeRoute();
    const [page, query] = route.split('?');
    const authPage = page === 'register' || page === 'login';
    el('auth-loading').hidden = true;
    el('portal-links').hidden = !profile;
    if (!profile) {
      afterLogin = destination(authPage ? new URLSearchParams(query).get('next') ?? '' : route);
      const next = afterLogin === 'home' ? '' : '?next=' + encodeURIComponent(afterLogin);
      mode = page === 'login' ? 'login' : 'register';
      history.replaceState(null, '', '#' + mode + next);
      const register = mode === 'register';
      if (!el('portal-auth').hidden) password.value = '';
      el('auth-display-field').hidden = !register;
      display.disabled = !register;
      el('auth-title').textContent = register ? 'Tạo tài khoản' : 'Đăng nhập';
      submit.textContent = register ? 'Tạo tài khoản' : 'Đăng nhập';
      el('auth-intro').textContent = register ? 'Đặt tên để bạn bè nhận ra bạn trong game. Bạn nhận được ' + welcomeCoins + ' Xu Di Sản khi đăng ký.' : 'Đăng nhập để tiếp tục hành trình của bạn.';
      switchMode.href = (register ? '#login' : '#register') + next;
      switchMode.textContent = register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký';
      password.autocomplete = register ? 'new-password' : 'current-password';
      route = 'auth';
    } else if (authPage || route === 'auth') {
      route = destination(new URLSearchParams(query).get('next') ?? '');
      history.replaceState(null, '', '#' + route);
    }
    el('portal-home').hidden = route === 'auth' || route === 'equipment';
    el('portal-auth').hidden = route !== 'auth';
    el('portal-equipment').hidden = route !== 'equipment';
    if (route !== 'equipment' && showcaseDialog.open) showcaseDialog.close();
    if (route === 'equipment') renderEquipment();
    message('');
    onPage(route);
    window.scrollTo(0, 0);
  }

  async function update(control: HTMLButtonElement, route: string, data: object) {
    if (pending) return;
    pending = control.disabled = true;
    message('');
    try {
      apply(await request(route, data));
      if (route === 'logout') {
        history.replaceState(null, '', '#login');
        navigate();
      }
    }
    catch (error) { message(error instanceof Error ? error.message : 'Không thể kết nối máy chủ.'); }
    finally { pending = control.disabled = false; syncShowcaseAction(); }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!ready || pending || profile) return;
    display.value = display.value.trim();
    const data = Object.fromEntries(new FormData(form));
    await update(submit, mode, data);
    if (profile) {
      form.reset();
      history.replaceState(null, '', '#' + afterLogin);
      navigate();
    }
  });
  wallet.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-wallet]');
    if (button) void update(button, button.dataset.wallet!, {});
  });
  items.addEventListener('click', event => {
    const previewBtn = (event.target as Element).closest<HTMLButtonElement>('[data-preview]');
    if (previewBtn) {
      void openShowcase(previewBtn.dataset.preview!);
      return;
    }
    const button = (event.target as Element).closest<HTMLButtonElement>('.equipment-card__action');
    if (!button) return;
    if (!profile) return;
    const id = button.dataset.item!;
    const targetItem = [...avatars, ...diceSkins, ...pets].find(entry => entry.id === id);
    const targetKind = targetItem ? kindOf(targetItem) : kind;
    void update(button, profile.owned.includes(id) ? 'equip' : 'buy', { kind: targetKind, id });
  });
  showcaseAction.addEventListener('click', () => {
    if (!showcaseItem || showcaseAction.disabled) return;
    if (!profile) return;
    const itemKind = kindOf(showcaseItem);
    void update(showcaseAction, profile.owned.includes(showcaseItem.id) ? 'equip' : 'buy', { kind: itemKind, id: showcaseItem.id });
  });
  showcaseRoll.addEventListener('click', () => {
    if (!showcaseCtrl || showcaseRoll.hidden) return;
    const value = showcaseCtrl.roll();
    showcaseHint.textContent = 'Tung được ' + value + ' · Kéo để xoay 360°';
  });
  el('showcase-close').addEventListener('click', () => showcaseDialog.close());
  showcaseDialog.addEventListener('close', () => {
    showcaseCtrl?.dispose();
    showcaseCtrl = undefined;
    showcaseItem = null;
  });
  showcaseDialog.addEventListener('click', event => {
    if (event.target === showcaseDialog) showcaseDialog.close();
  });
  el('show-avatars').addEventListener('click', () => { kind = 'avatar'; selectedSet = ''; renderEquipment(); });
  el('show-dice').addEventListener('click', () => { kind = 'dice'; selectedSet = ''; renderEquipment(); });
  el('show-pets').addEventListener('click', () => { kind = 'pet'; selectedSet = ''; renderEquipment(); });
  achievementList.addEventListener('click', event => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-claim]');
    if (!btn || !profile) return;
    void update(btn, 'claim', { id: btn.dataset.claim });
  });
  setsContainer.addEventListener('click', event => {
    const card = (event.target as Element).closest<HTMLButtonElement>('[data-set]');
    if (!card) return;
    const setId = card.dataset.set ?? '';
    selectedSet = selectedSet === setId ? '' : setId;
    renderEquipment();
  });
  themes.addEventListener('click', event => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('.wardrobe__theme');
    if (!btn) return;
    selectedTheme = btn.dataset.theme ?? '';
    selectedSet = '';
    renderEquipment();
  });
  window.addEventListener('hashchange', navigate);
  window.addEventListener('heritage:match', event => {
    if (!profile) return;
    const detail = (event as CustomEvent<{ won?: boolean; wager?: number }>).detail;
    const won = Boolean(detail?.won);
    const wager = typeof detail?.wager === 'number' ? detail.wager : 0;
    void request('match', { won, wager }).then(apply).catch(() => {});
  });
  window.addEventListener('heritage:wager', event => {
    if (!profile) return;
    const amount = Number((event as CustomEvent<{ amount?: number }>).detail?.amount ?? 0);
    if (amount > 0) void request('wager', { amount }).then(apply).catch(err => message(err instanceof Error ? err.message : 'Không đủ xu cược.'));
  });
  void request('profile').then(value => {
    ready = true;
    apply(value);
    navigate();
  }).catch(error => {
    ready = true;
    navigate();
    message(error instanceof Error ? error.message : 'Không thể kết nối máy chủ tài khoản.');
  });
  return {
    async beginMatch(amount: number, ticket: string) {
      const match = await request<{ ticket: string; profile: Profile }>('begin', { amount, ticket });
      apply(match.profile);
      return match.ticket;
    },
    async finishMatch(ticket: string, won: boolean) {
      apply(await request('match', { ticket, won }));
    },
  };
}
