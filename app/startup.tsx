import EyeIcon from "@/assets/icons/eyeicon.svg";
import { AppError } from "@/shared/errors/AppError";
import { ADEApi } from "@/shared/services/ade/adeApi";
import { SessionManager } from "@/shared/services/ade/session/SessionManager";
import Logger from "@/shared/services/logger/Logger";
import { StorageManager } from "@/shared/services/storage/storage";
import colors from "@/styles/colors";
import { Checkbox } from "expo-checkbox";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Toast from "react-native-toast-message";

export default function () {
    const router = useRouter();
    const [privacyChecked, setPrivacyChecked] = useState(false);
    const [termsChecked, setTermsChecked] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [hiddenPassword, setHiddenPassword] = useState(true);

    useEffect(() => {
        Logger.info("\n\nNavigated to Startup Screen\n\n");
    }, []);

    return (
        <ScrollView className="flex-1 pt-16 bg-bg px-5">
            <Text className="text-text text-3xl font-semibold h-32">
                Connectez-vous à l'INP via vos identifiants Agalan
            </Text>
            <View className="flex flex-col gap-4">
                <View className="flex flex-col gap-2">
                    <Text className="text-text text-xl">
                        Nom d'utilisateur
                    </Text>
                    <TextInput
                        placeholder="nomp"
                        autoCapitalize="none"
                        keyboardType="visible-password"
                        className="text-text border border-text px-3 h-12 rounded-md justify-center"
                        placeholderTextColor={colors.grey}
                        onChangeText={setUsername}
                    />
                </View>
                {/* Champ Mot de passe */}
                <View className="flex flex-col gap-2">
                    <Text className="text-text text-xl">
                        Mot de passe
                    </Text>
                    <View className="flex-row items-center border border-text rounded-md px-3 h-12">
                        <TextInput
                            placeholder="••••••••••••••"
                            autoCapitalize="none"
                            onChangeText={setPassword}
                            className="flex-1 text-text h-full p-0"
                            placeholderTextColor={colors.grey}
                            secureTextEntry={hiddenPassword}
                        />
                        <Pressable
                            onPress={() => {
                                Logger.info("Toggled password visibility: ", !hiddenPassword);
                                setHiddenPassword(!hiddenPassword)
                            }}
                            className="justify-center items-center ml-2"
                        >
                            <EyeIcon stroke={"white"} />
                        </Pressable>
                    </View>
                </View>
                <Pressable
                    onPress={() => {
                        Logger.info("Toggled terms: ", !termsChecked);
                        setTermsChecked(!termsChecked)
                    }}
                    className="flex-row items-center gap-3 mt-5"
                >
                    <Checkbox
                        value={termsChecked}
                        onValueChange={setTermsChecked}
                        color={termsChecked ? colors.accent : undefined}
                    />
                    <Text className="text-text flex-1">
                        J'ai lu et pris connaissance des{' '}
                        <Link href={
                            {
                                pathname: "/viewers/MarkdownViewer",
                                params: {
                                    markdownUrl: "https://cdn.fouinard.fr/CPPocket/cgu.md"
                                }
                            }
                        } style={{ color: colors.accent }}>
                            conditions d'utilisations
                        </Link>
                    </Text>
                </Pressable>
                <Pressable
                    onPress={() => {
                        Logger.info("Toggled privacy: ", !privacyChecked);
                        setPrivacyChecked(!privacyChecked);
                    }}
                    className="flex-row items-center gap-3"
                >
                    <Checkbox
                        value={privacyChecked}
                        onValueChange={setPrivacyChecked}
                        color={privacyChecked ? colors.accent : undefined}
                    />
                    <Text className="text-text flex-1">
                        J'ai lu et pris connaissance de la{' '}
                        <Link href={
                            {
                                pathname: "/viewers/MarkdownViewer",
                                params: {
                                    markdownUrl: "https://cdn.fouinard.fr/CPPocket/politique_confidentialite.md"
                                }
                            }
                        } style={{ color: colors.accent }}>
                            politique de confidentialité
                        </Link>
                    </Text>
                </Pressable>
            </View>
            <Pressable className="mt-10 p-2 border border-text rounded-md w-1/2 self-center" onPress={async () => {
                Logger.info("Attempting to log in");
                if (!termsChecked) {
                    Logger.warn("User attempted to log in without accepting terms.");
                    return Toast.show({
                        type: 'error',
                        text2: 'Vous devez accepter les conditions d\'utilisation pour continuer.',
                        position: 'bottom',
                    });
                }
                if (!privacyChecked) {
                    Logger.warn("User attempted to log in without accepting privacy policy.");
                    return Toast.show({
                        type: 'error',
                        text2: 'Vous devez accepter la politique de confidentialité pour continuer.',
                        position: 'bottom',
                    });
                }
                Toast.hide();
                try {
                    await ADEApi.Auth.createSession({ username, password });
                    Logger.info("User logged in successfully");
                } catch (error) {
                    if (!(error instanceof AppError && error.code === "AUTH_FAILED")) throw error;
                    Logger.error("Login failed", error);
                    Toast.show({
                        type: 'error',
                        text2: `Identifiants invalides !`,
                        position: 'bottom',
                    });
                    return;
                }
                Logger.info("Storing credentials securely for user: ", username);
                await StorageManager.Secure.set('username', username);
                await StorageManager.Secure.set('password', password);
                Toast.show({
                    type: 'success',
                    text2: `Identifiants enregistrés avec succès !`,
                    position: 'bottom',
                });
                const hasClassSelected = await StorageManager.Default.get<string[][]>('ADEClassTreeList');
                if (!hasClassSelected) {
                    Logger.info("No class selected, redirecting to class selector.");
                    await StorageManager.Default.remove('ADEClassTreeList');
                    router.push("/treeselector");
                    return;
                } else {
                    Logger.info("Class already selected, proceeding to schedule.");
                    await SessionManager.getInstance().selectClass(hasClassSelected);
                    router.push("/schedule/schedule");
                }
            }}>
                <Text className="text-text text-center">
                    Se connecter
                </Text>
            </Pressable>
        </ScrollView>
    );
}