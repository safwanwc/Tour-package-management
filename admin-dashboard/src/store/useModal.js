import React from "react";
import { create } from "zustand";

const useModal = create((set, get) => ({
    modal: null,
    tempCurrentModal: null,
    prevModal: null,
    showCloseButton: true,
    openModal: (content, closeButton = true) => {
        set((state) => ({
            ...state,
            prevModal: get().tempCurrentModal || null,
            tempCurrentModal: content,
            modal: content,
            showCloseButton: closeButton,
        }));
    },
    closeModal: () =>
        set((state) => ({ ...state, modal: null, showCloseButton: true })),
    openPrevModal: () =>
        get().prevModal
            ? get().openModal(
                  React.cloneElement(get().prevModal, {
                      closeModal: get().closeModal,
                      openPrevModal: get().openPrevModal,
                  })
              )
            : null,
}));

export default useModal;
