import { useRouter } from 'expo-router';
import { createContext, ReactNode, useRef } from 'react';
import { Dimensions, View } from 'react-native';

export const DeveloperGestureContext = createContext(null);
const sequence = ['TL', 'TL', 'TR', 'TR', 'CENTER', 'CENTER'];
const timeout = 1500;

export default function DeveloperGestureProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const taps = useRef<string[]>([]);
    const lastTap = useRef(0);
    const handleTouch = (event: { nativeEvent: { pageX: any; pageY: any; }; }) => {
        const now = Date.now();
        if (now - lastTap.current > timeout) {
            taps.current = [];
        }
        lastTap.current = now;
        const { pageX, pageY } = event.nativeEvent;
        const { width, height } = Dimensions.get('window');
        let zone;
        if (pageY < height * 0.25) {
            zone = pageX < width / 2 ? 'TL' : 'TR';
        } else if (pageX > width * 0.3 && pageX < width * 0.7 && pageY > height * 0.3 && pageY < height * 0.7) {
            zone = 'CENTER';
        } else {
            taps.current = [];
            return;
        }
        const index = taps.current.length;
        if (zone !== sequence[index]) {
            taps.current = zone == 'TL' ? ['TL'] : [];
            return;
        }
        taps.current.push(zone);
        if (taps.current.length == sequence.length) {
            taps.current = [];
            router.push('/dev');
        }
    };
    return (
        <DeveloperGestureContext.Provider value={null}>
            <View
                style={{ flex: 1 }}
                onTouchEndCapture={handleTouch}
            >
                {children}
            </View>
        </DeveloperGestureContext.Provider>
    );
}