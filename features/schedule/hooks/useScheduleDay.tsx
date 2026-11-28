import { ADEApi } from "@/shared/services/ade/adeApi";
import { formatDateKey } from "@/shared/utils/Time";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { ParsedLesson, ScheduleDayData } from "../types";
import { parseLessonsToPeriods } from "../utils/parseLessonsToPeriods";

export default function useScheduleDay(date: Date) {
    const dateKey = formatDateKey(date);
    const select = useCallback(
        (lessons: ParsedLesson[]): ScheduleDayData => ({ date, periods: parseLessonsToPeriods(lessons) }),
        [dateKey]
    );

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['schedule-day', dateKey],
        queryFn: () => ADEApi.Schedule.getIcal(date),
        select,
        staleTime: 15 * 60 * 1000,
        throwOnError: true
    });

    return {
        data,
        isLoading,
        error,
        refetch
    };
}