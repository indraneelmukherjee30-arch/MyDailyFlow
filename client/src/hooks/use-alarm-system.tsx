import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import type { RoutineItem } from "@shared/schema";

interface AlarmState {
  isAlarmActive: boolean;
  currentAlarm: RoutineItem | null;
  showAlarmModal: boolean;
}

export function useAlarmSystem() {
  const [alarmState, setAlarmState] = useState<AlarmState>({
    isAlarmActive: false,
    currentAlarm: null,
    showAlarmModal: false,
  });
  const [snoozeMap, setSnoozeMap] = useState<Map<string, Date>>(new Map());
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const today = new Date().getDay();
  const { data: routines } = useQuery<RoutineItem[]>({
    queryKey: ['/api/routines', today],
    refetchInterval: 30000, // Refetch every 30 seconds to keep data fresh
  });

  // Initialize Web Audio API
  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    return () => {
      ctx.close();
    };
  }, []);

  // Play alarm sound using Web Audio API
  const playAlarmSound = useCallback(() => {
    if (!audioContext) return;

    try {
      // Resume audio context if suspended (required for autoplay policies)
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Create a pleasant alarm sound (beep pattern)
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      // Fade in and out
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);

      // Play three beeps
      setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        const gain2 = audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(audioContext.destination);
        osc2.frequency.value = 800;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0, audioContext.currentTime);
        gain2.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
        gain2.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
        osc2.start(audioContext.currentTime);
        osc2.stop(audioContext.currentTime + 0.5);
      }, 600);

      setTimeout(() => {
        const osc3 = audioContext.createOscillator();
        const gain3 = audioContext.createGain();
        osc3.connect(gain3);
        gain3.connect(audioContext.destination);
        osc3.frequency.value = 800;
        osc3.type = 'sine';
        gain3.gain.setValueAtTime(0, audioContext.currentTime);
        gain3.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
        gain3.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
        osc3.start(audioContext.currentTime);
        osc3.stop(audioContext.currentTime + 0.5);
      }, 1200);
    } catch (error) {
      console.error('Failed to play alarm sound:', error);
    }
  }, [audioContext]);

  // Check for alarms
  useEffect(() => {
    if (!routines || routines.length === 0) return;

    const checkAlarms = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      for (const routine of routines) {
        if (!routine.alarmEnabled) continue;

        // Check if this routine is snoozed
        const snoozeUntil = snoozeMap.get(routine.id);
        if (snoozeUntil && now < snoozeUntil) {
          continue;
        }

        // Check if alarm time matches
        if (routine.startTime === currentTime && !alarmState.isAlarmActive) {
          setAlarmState({
            isAlarmActive: true,
            currentAlarm: routine,
            showAlarmModal: true,
          });
          playAlarmSound();
          break;
        }
      }
    };

    // Check every second
    const interval = setInterval(checkAlarms, 1000);
    return () => clearInterval(interval);
  }, [routines, snoozeMap, alarmState.isAlarmActive, playAlarmSound]);

  const dismissAlarm = useCallback(() => {
    setAlarmState({
      isAlarmActive: false,
      currentAlarm: null,
      showAlarmModal: false,
    });
  }, []);

  const snoozeAlarm = useCallback((minutes: number) => {
    if (alarmState.currentAlarm) {
      const snoozeUntil = new Date();
      snoozeUntil.setMinutes(snoozeUntil.getMinutes() + minutes);
      
      setSnoozeMap(prev => new Map(prev).set(alarmState.currentAlarm!.id, snoozeUntil));
      setAlarmState({
        isAlarmActive: false,
        currentAlarm: null,
        showAlarmModal: false,
      });
    }
  }, [alarmState.currentAlarm]);

  return {
    ...alarmState,
    dismissAlarm,
    snoozeAlarm,
    setShowAlarmModal: (show: boolean) => setAlarmState(prev => ({ ...prev, showAlarmModal: show })),
  };
}
