(() => {
      const trigger = document.querySelector('.nuru-image-trigger');
      const dialog = document.getElementById('nuruAgeDialog');
      if (!trigger || !dialog) return;
      const confirmView = dialog.querySelector('.nuru-age-confirm');
      const imageView = dialog.querySelector('.nuru-age-view');
      const yes = dialog.querySelector('.nuru-age-yes');
      const no = dialog.querySelector('.nuru-age-no');
      const close = dialog.querySelector('.nuru-age-close');
      const open = () => {
        confirmView.style.display = '';
        imageView.style.display = 'none';
        dialog.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        yes.focus();
      };
      const dismiss = () => {
        dialog.classList.remove('is-open');
        document.body.style.overflow = '';
        trigger.focus();
      };
      trigger.addEventListener('click', open);
      yes.addEventListener('click', () => {
        confirmView.style.display = 'none';
        imageView.style.display = 'block';
        close.focus();
      });
      no.addEventListener('click', dismiss);
      close.addEventListener('click', dismiss);
      dialog.addEventListener('click', event => { if (event.target === dialog) dismiss(); });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && dialog.classList.contains('is-open')) dismiss();
      });
    })();
