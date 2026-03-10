function setupModal(modal, closeButton) {
  if (!modal) {
    return {
      show: () => {},
      hide: () => {},
    };
  }

  const show = () => {
    modal.classList.remove('opacity-0', 'invisible');
    modal.classList.add('opacity-100', 'visible');
    const modalContent = modal.querySelector('div');
    if (modalContent) {
      modalContent.classList.remove('scale-95');
      modalContent.classList.add('scale-100');
    }
    document.body.style.overflow = 'hidden';
  };

  const hide = () => {
    modal.classList.remove('opacity-100', 'visible');
    modal.classList.add('opacity-0', 'invisible');
    const modalContent = modal.querySelector('div');
    if (modalContent) {
      modalContent.classList.remove('scale-100');
      modalContent.classList.add('scale-95');
    }
    document.body.style.overflow = 'auto';
  };

  if (closeButton) {
    closeButton.addEventListener('click', hide);
  }

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      hide();
    }
  });

  return { show, hide };
}

function initAuthModal() {
  const loginModal = setupModal(
    document.getElementById('login-modal'),
    document.getElementById('close-login'),
  );
  const registerModal = setupModal(
    document.getElementById('register-modal'),
    document.getElementById('close-register'),
  );
  const avatarModal = setupModal(
    document.getElementById('avatar-modal'),
    document.getElementById('close-avatar'),
  );
  const createPostModal = setupModal(
    document.getElementById('create-post-modal'),
    document.getElementById('close-create-post'),
  );

  return {
    loginModal,
    registerModal,
    avatarModal,
    createPostModal,
  };
}

export { initAuthModal };
