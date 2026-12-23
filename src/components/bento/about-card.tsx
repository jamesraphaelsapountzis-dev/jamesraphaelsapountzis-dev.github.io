import { about } from "@/content/site";
import { Tile } from "./tile";

/** One statement in black running into grey, with the tools at the foot of the card. */
export function AboutCard() {
  return (
    <Tile id="about" aria-labelledby="about-title">
      <div className="h-lead">
        <h2 id="about-title">{about.statement}</h2> <p>{about.fact}</p>
      </div>
      <p className="h-body">
        <span className="sr-only">Tools: </span>
        {about.stack.join(", ")}
      </p>
    </Tile>
  );
}
