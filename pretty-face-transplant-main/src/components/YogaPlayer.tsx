import { useEffect, useState } from "react";
import { Pause, Play, SkipForward, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { YogaSession } from "@/data/wellness";
import { formatClock, poseSeconds } from "@/lib/yoga";

interface Props {
  session: YogaSession;
  saving: boolean;
  onFinish: (practisedSeconds: number) => void;
}

const YogaPlayer = ({ session, saving, onFinish }: Props) => {
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(() => poseSeconds(session.poses[0]));
  const [practised, setPractised] = useState(0);
  const [paused, setPaused] = useState(false);

  const pose = session.poses[index];
  const upNext = session.poses[index + 1];
  const done = left === 0 && !upNext;

  useEffect(() => {
    if (paused || done) return;
    const timer = window.setTimeout(() => {
      setPractised((s) => s + 1);
      if (left > 1 || !upNext) {
        setLeft(left - 1);
      } else {
        setIndex(index + 1);
        setLeft(poseSeconds(upNext));
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [paused, done, left, index, upNext]);

  const skip = () => {
    if (!upNext) return setLeft(0);
    setIndex(index + 1);
    setLeft(poseSeconds(upNext));
  };

  return (
    <div className="mt-5 p-5 rounded-2xl bg-secondary/60 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {done ? "Session complete" : `Pose ${index + 1} of ${session.poses.length}`}
      </p>
      <p className="text-xl font-extrabold tracking-tight mt-1">
        {done ? "Lovely work. Namaste 🙏" : pose.name}
      </p>
      {!done && (
        <>
          <p className="text-5xl font-extrabold tabular-nums my-4" role="timer">
            {formatClock(left)}
          </p>
          <p className="text-sm text-muted-foreground">
            {upNext ? `Next: ${upNext.name}` : "Last pose"}
          </p>
          <div className="flex justify-center gap-2 mt-4">
            <Button variant="outline" onClick={() => setPaused(!paused)}>
              {paused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
              {paused ? "Resume" : "Pause"}
            </Button>
            <Button variant="outline" onClick={skip}>
              <SkipForward className="h-4 w-4 mr-2" /> Skip pose
            </Button>
          </div>
        </>
      )}
      <Button className="mt-4 w-full" disabled={saving} onClick={() => onFinish(practised)}>
        <Square className="h-4 w-4 mr-2" />
        {saving ? "Saving…" : "Finish session"}
      </Button>
    </div>
  );
};

export default YogaPlayer;
