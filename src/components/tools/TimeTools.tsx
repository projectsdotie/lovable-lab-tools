import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlarmClock, Pause, Play, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio context restrictions
  }
}

export const TimeTools = React.memo(function TimeTools() {
  return (
    <div className="space-y-4 animate-fade-in">
      <Tabs defaultValue="timer" className="w-full">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="timer">Timer</TabsTrigger>
          <TabsTrigger value="stopwatch">Stopwatch</TabsTrigger>
          <TabsTrigger value="alarm">Alarm</TabsTrigger>
        </TabsList>

        <TabsContent value="timer" className="mt-4">
          <Timer />
        </TabsContent>

        <TabsContent value="stopwatch" className="mt-4">
          <Stopwatch />
        </TabsContent>

        <TabsContent value="alarm" className="mt-4">
          <Alarm />
        </TabsContent>
      </Tabs>
    </div>
  );
});

function Timer() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(minutes * 60 + seconds);
  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);
  const { toast } = useToast();

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(minutes * 60 + seconds);
    }
  }, [minutes, seconds, isActive]);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    endTimeRef.current = Date.now() + timeLeft * 1000;
    intervalRef.current = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsActive(false);
        playCompletionChime();
        toast({
          title: "Timer complete",
          description: "Your countdown timer has finished.",
        });
      }
    }, 250);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, toast]);

  const formatTime = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStart = () => {
    if (timeLeft > 0) setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(minutes * 60 + seconds);
  };

  return (
    <Card className="glass">
      <CardContent className="pt-6">
        <div className="text-center space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between space-x-4">
              <div className="space-y-2 flex-1">
                <Label htmlFor="minutes">Minutes</Label>
                <Input
                  id="minutes"
                  type="number"
                  min="0"
                  max="59"
                  value={minutes}
                  onChange={(e) =>
                    setMinutes(Math.max(0, Math.min(59, parseInt(e.target.value, 10) || 0)))
                  }
                  disabled={isActive}
                  className="text-center"
                />
              </div>
              <div className="space-y-2 flex-1">
                <Label htmlFor="seconds">Seconds</Label>
                <Input
                  id="seconds"
                  type="number"
                  min="0"
                  max="59"
                  value={seconds}
                  onChange={(e) =>
                    setSeconds(Math.max(0, Math.min(59, parseInt(e.target.value, 10) || 0)))
                  }
                  disabled={isActive}
                  className="text-center"
                />
              </div>
            </div>

            <div className="text-5xl font-light tracking-tight" aria-live="polite">
              {formatTime()}
            </div>
          </div>

          <div className="flex justify-center space-x-2">
            {!isActive ? (
              <Button onClick={handleStart} size="sm" className="gap-1">
                <Play className="h-4 w-4" /> Start
              </Button>
            ) : (
              <Button onClick={handlePause} size="sm" variant="secondary" className="gap-1">
                <Pause className="h-4 w-4" /> Pause
              </Button>
            )}
            <Button onClick={handleReset} size="sm" variant="outline" className="gap-1">
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stopwatch() {
  const [time, setTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isActive) {
      startTimeRef.current = Date.now() - time * 1000;
      intervalRef.current = window.setInterval(() => {
        setTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const formatTime = () => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="glass">
      <CardContent className="pt-6">
        <div className="text-center space-y-6">
          <div className="text-6xl font-light tracking-tighter" aria-live="polite">
            {formatTime()}
          </div>

          <div className="flex justify-center space-x-2">
            {!isActive ? (
              <Button onClick={() => setIsActive(true)} size="sm" className="gap-1">
                <Play className="h-4 w-4" /> Start
              </Button>
            ) : (
              <Button
                onClick={() => setIsActive(false)}
                size="sm"
                variant="secondary"
                className="gap-1"
              >
                <Pause className="h-4 w-4" /> Pause
              </Button>
            )}
            <Button
              onClick={() => {
                setIsActive(false);
                setTime(0);
              }}
              size="sm"
              variant="outline"
              className="gap-1"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Alarm() {
  const [alarmTime, setAlarmTime] = useState("");
  const [isSet, setIsSet] = useState(false);
  const [status, setStatus] = useState("");
  const intervalRef = useRef<number | null>(null);
  const { toast } = useToast();

  const setAlarm = () => {
    if (!alarmTime) {
      setStatus("Please set a time");
      return;
    }

    setIsSet(true);
    setStatus(`Alarm set for ${alarmTime}`);

    intervalRef.current = window.setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;

      if (currentTime === alarmTime) {
        setStatus("Time's up!");
        playCompletionChime();
        toast({
          title: "Alarm",
          description: `Your ${alarmTime} alarm is ringing.`,
        });
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsSet(false);
      }
    }, 1000);
  };

  const cancelAlarm = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsSet(false);
    setStatus("Alarm cancelled");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <Card className="glass">
      <CardContent className="pt-6">
        <div className="text-center space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="alarmTime">Set Alarm Time</Label>
              <Input
                id="alarmTime"
                type="time"
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                disabled={isSet}
                className="text-center"
              />
            </div>

            {status && (
              <div
                aria-live="polite"
                className={cn(
                  "text-sm font-medium",
                  status.includes("up") ? "text-green-600 dark:text-green-400" : ""
                )}
              >
                {status}
              </div>
            )}
          </div>

          <div className="flex justify-center space-x-2">
            {!isSet ? (
              <Button onClick={setAlarm} size="sm" className="gap-1">
                <AlarmClock className="h-4 w-4" /> Set Alarm
              </Button>
            ) : (
              <Button onClick={cancelAlarm} size="sm" variant="destructive" className="gap-1">
                <AlarmClock className="h-4 w-4" /> Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
