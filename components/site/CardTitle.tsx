import { Fragment } from "react";

/** Largeur moyenne d'une lettre de la police des titres, en em, avec un peu de marge. */
const LETTER_WIDTH = 0.55;

/** Titre d'une petite carte : se coupe aux espaces et après « _ », et rétrécit si un mot est plus large que la carte. */
export default function CardTitle({ children }: { children: string }) {
  const longest = Math.max(...children.split(/\s|(?<=_)/).map((word) => word.length));
  return (
    <div className="mb-3 [container-type:inline-size]">
      <h3
        className="font-display text-[length:min(2.6rem,var(--fit))] sm:text-[length:min(3rem,var(--fit))]"
        style={{ lineHeight: 1, ["--fit" as string]: `calc(100cqw / ${longest * LETTER_WIDTH})` }}
      >
        {children.split(/(?<=_)/).map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
      </h3>
    </div>
  );
}
