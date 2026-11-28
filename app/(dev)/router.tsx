import { Href, Link, useSitemap } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RouterPage() {
    const sitemap = useSitemap()?.children.map(c => c?.href);

    useEffect(() => {
        console.log("Sitemap:", sitemap);
    }, [sitemap]);

    return (
        <SafeAreaView className='flex-1 bg-bg'>
            <ScrollView className='px-5 flex-1 flex flex-col' contentContainerStyle={{ paddingBottom: 128 }}>
                {
                    sitemap?.map((route, index) => (
                        <Link key={index} href={route as Href ?? "/"} className='mb-5 bg-amber-200 h-5'
                            style={{
                                paddingBottom: 20
                            }}
                        >
                            <Text className='text-text text-xl'>{route as string}</Text>
                        </Link>
                    ))
                }
            </ScrollView>
        </SafeAreaView>
    );
}