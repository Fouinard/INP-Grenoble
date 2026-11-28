import * as FileSystem from "expo-file-system/legacy";
import { Pressable, Text, View } from 'react-native';
import Toast from "react-native-toast-message";
import Logger from '../services/logger/Logger';


type Props = { onRetry?: () => void };

const sendReport = async () => {
    const formData = new FormData();
    formData.append("title", "ErrorBoundary Report")
    formData.append("message", "Automatic report generated from an ErrorBoundary")

    const fileContent = await FileSystem.readAsStringAsync(Logger.getFileUri(), { encoding: FileSystem.EncodingType.UTF8 });
    const blob = new Blob([fileContent], { type: "text/plain" });
    formData.append("logFile", blob, "application.log");
    const response = await fetch("https://cppocket.fouinard.fr/api/report/send", {
        method: "POST",
        body: formData,
        headers: {
            Accept: "application/json"
        }
    })
    const data = await response.json()
    return data
}

export function ErrorFallback({ onRetry }: Props) {
    return (
        <View className="flex justify-center items-center text-text size-full gap-y-10">
            <Text className="text-text">Oups, quelque chose s'est mal passé.</Text>
            <Pressable className="px-4 py-2 rounded-xl bg-slate-500" onPress={async () => {
                const res = await sendReport()
                if (res.success) Toast.show({
                    type: 'success',
                    text2: `Rapport envoyé avec Succès`,
                    position: 'bottom',
                })
            }}>
                <Text className="text-text">Envoyer un rapport de bug.</Text>
            </Pressable>
            {onRetry &&
                <Pressable className="px-4 py-2 rounded-xl bg-slate-500" onPress={onRetry}><Text className="text-text">Réessayer</Text></Pressable>
            }
        </View >
    );
}