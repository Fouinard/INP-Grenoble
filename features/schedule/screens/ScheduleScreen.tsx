import Logger from "@/shared/services/logger/Logger";
import DateTimePicker from '@expo/ui/community/datetime-picker';
import PagerView, { type PagerViewRef } from '@expo/ui/community/pager-view';
import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import ScheduleDay from "../components/ScheduleDay";
import useSchedulePager from "../hooks/useSchedulePager";

export default function ScheduleScreen() {
    Logger.info("Rendering ScheduleScreen");
    const { currentDate, displayedDate, pager } = useSchedulePager();
    const pagerRef = useRef<PagerViewRef>(null);
    const [timePickerShow, setTimePickerShow] = useState(false);

    return (
        <View className="flex-1 pt-16 bg-bg px-5">
            {timePickerShow && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={currentDate.date}
                    mode="date"
                    is24Hour={true}
                    onValueChange={(event, selectedDate) => {
                        if (selectedDate) {
                            pager.changeCurrentDate(selectedDate);
                        }
                        Logger.info("Date selected in time picker", selectedDate);
                        setTimePickerShow(false);
                    }}
                    onDismiss={() => setTimePickerShow(false)}
                />
            )}
            <Pressable
                onPress={() => {
                    Logger.info("Opening time picker");
                    setTimePickerShow(true)
                }}
            >
                <Text className="text-text text-3xl font-semibold">
                    {displayedDate.naturalLanguageDate}
                </Text>
                <Text className="text-grey text-lg font-normal">
                    {displayedDate.naturalRelativeTime}
                </Text>
            </Pressable>
            <PagerView
                key={currentDate.date.toISOString()}
                ref={pagerRef}
                initialPage={1}
                className="flex-1"
                onPageSelected={pager.handlePageSelected}
                onPageScroll={pager.handlePageScroll}
            >
                <ScheduleDay date={pager.prevDate} />
                <ScheduleDay date={currentDate.date} />
                <ScheduleDay date={pager.nextDate} />
            </PagerView>
        </View>
    );
}