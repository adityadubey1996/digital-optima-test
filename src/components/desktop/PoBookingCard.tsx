import { Progress } from "@/components/ui/progress"
import { Card } from "@/components/ui/card"
import { useTheme } from "../../context/ThemeContext"
import { borderRadius } from "@/theme/base"
import Medal from '@/assets/Medal.svg'
import { useState, useEffect, useCallback } from 'react'

export default function PoBookingCard(data: any) {
    const { theme } = useTheme()
    // const progressPercentage = 60
    const [progressPercentage, setProgressPercentage] = useState(0);
useEffect(() => {
        let Data = data?.data || [];
        console.log(data, "data in PoBookingCard",Data);

        const findtheOverallCount = Data.reduce(
            (acc: { otherCount: number; group1Count: number }, item: any) => {
                return {
                    otherCount: acc.otherCount + (item?.otherCount || 0),
                    group1Count: acc.group1Count + (item?.group1Count || 0),
                };
            },
            { otherCount: 0, group1Count: 0 }
        );
        const total = findtheOverallCount.otherCount + findtheOverallCount.group1Count;

         let avg:any = total > 0
            ? (findtheOverallCount.otherCount / total) * 100
            : 0;
            setProgressPercentage(avg.toFixed(1))
            // setProgressPercentage(10)

        // progressPercentage = 10;
        console.log("datafilterRangefilterRange", progressPercentage,avg, findtheOverallCount);

    }, [progressPercentage]);
    return (
        
        <div className="w-full max-w-7xl mx-auto p-4">
            <Card className="p-6 shadow-md relative">
                <div className="flex flex-col gap-2">
                    {/* Header Section */}
                    <div className="flex items-center justify-between">
                        <div className="flex  gap-3" style={{
                            alignItems: 'baseline'
                        }}>
                            <span
                                style={{
                                    color: theme.colors.success,
                                    fontSize: theme.fonts.web.buyerHomePage.poBookingCard.poBookingPercentageFont.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.poBookingPercentageFont.weight,
                                }}
                            >
                                {progressPercentage}%
                            </span>
                            <span
                                style={{
                                    color: theme.colors.textSecondary,
                                    fontSize: theme.fonts.web.buyerHomePage.poBookingCard.pobokingDescription.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.pobokingDescription.weight,
                                }}
                            >
                                PO's Booked for Ship-by-Date
                            </span>
                        </div>
                        <div
                            className="flex items-center gap-2 px-4 py-2 rounded-lg"
                            style={{ backgroundColor: theme.colors.thertiary }}
                        >
                            <img src={Medal} />
                            <span
                                style={{
                                    width: '50px',
                                    color: theme.colors.textSecondary,
                                    fontSize: theme.fonts.web.buyerHomePage.poBookingCard.statusMessage.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.statusMessage.weight,
                                }}
                            >
                                Good Going
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar Section */}
                    <div className="relative">
                        <Progress
                            value={progressPercentage}
                            className="h-5"
                            style={{
                                backgroundColor: theme.colors.secondary,
                            }}
                            indicatorClassName={`bg-[${theme.colors.primary}]`}
                            progressBarStyle={{
                                backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.borderRadius
                            }}
                        />

                    </div>

                    {/* Days Indicators */}
                    <div className="flex justify-between px-2">
                        <span
                            style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.size,
                                fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.weight,
                            }}
                        >
                            -21 days
                        </span>
                        <span
                            style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.size,
                                fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.weight,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                lineHeight: '8px'
                            }}
                        >

                            <span className="text-lg">{"😊"}</span>   -14 Days
                        </span>
                        <span
                            style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.size,
                                fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.weight,
                            }}
                        >
                            -10 Days
                        </span>
                    </div>
                </div>
            </Card>
        </div>
    )
}

