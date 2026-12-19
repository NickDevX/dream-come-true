"use client";

import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";

const documents = {
  terms: {
    title: "Умови користування",
    text: "Dream Come True знайомить людей. Перекази відбуваються за зовнішніми посиланнями, а покупки й доставку учасники організовують самостійно. Додавайте достовірні історії без контактних даних, адрес і номерів документів. Заявки дітей подає законний представник.",
  },
  privacy: {
    title: "Політика конфіденційності",
    text: "Перед поданням перевірте попередній перегляд мрії. В історії можуть відображатися ім’я, вік, категорія, фото та опис. Контакти й дані доставки потрібні для зв’язку та відправлення подарунка. Вони не відображаються в публічній картці.",
  },
};

export function DocumentLink({
  name,
  children,
}: {
  name: keyof typeof documents;
  children: string;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button
        type="button"
        variant="link"
        className="h-auto min-w-0 justify-start whitespace-normal p-0 text-left underline underline-offset-4"
        onClick={() => dialog.current?.showModal()}
      >
        {children}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(90%,32rem)] rounded-3xl bg-white p-8 text-pine backdrop:bg-pine/50"
      >
        <h2 id={titleId} className="text-h3">
          {documents[name].title}
        </h2>
        <p className="my-6 font-normal">{documents[name].text}</p>
        <Button type="button" onClick={() => dialog.current?.close()}>
          Закрити
        </Button>
      </dialog>
    </>
  );
}
