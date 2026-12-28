// Gest i przycisk "wstecz" w tablecie cofają o jeden ekran zamiast zamykać aplikację.

const jestStraznik = () => (history.state as { straznik?: boolean } | null)?.straznik === true;

export function postawStraznika() {
  if (!jestStraznik()) history.pushState({ straznik: true }, "");
}

export function strzezWstecz(wstecz: () => void, czyStrzec: () => boolean) {
  // Chrome szanuje dodatkowy wpis tylko wtedy, gdy użytkownik dotknął ekranu.
  document.addEventListener("pointerup", () => czyStrzec() && postawStraznika(), true);
  window.addEventListener("popstate", () => {
    if (!jestStraznik()) wstecz();
  });
}
