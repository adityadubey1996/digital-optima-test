import { Progress } from "@/components/ui/progress"
import { useState, useEffect, useCallback } from 'react'

import { Card } from "@/components/ui/card"
import { useTheme } from "@/context/ThemeContext"
import { borderRadius, getResponsiveSize } from "@/theme/base"
import Medal from '@/assets/Medal.svg'
import { ShipDateProvider, useShipDate } from '@/context/ShipDateContext';
import Star from '@assets/noto_star.svg'
import { PercentCircle } from "lucide-react"

// Function to get star rating and text based on progress percentage
const getStarRating = (percentage: number) => {
    if (percentage >= 95) {
        return { stars: 5, text: "Excellent! Keep it up!" };
    } else if (percentage >= 80) {
        return { stars: 4, text: "Great progress!" };
    } else if (percentage >= 60) {
        return { stars: 3, text: "Good work!" };
    } else if (percentage >= 40) {
        return { stars: 2, text: "Keep going" };
    } else if (percentage >= 20) {
        return { stars: 1, text: "Need improvement" };
    } else {
        return { stars: 0, text: "Critical attention needed" };
    }
};

// Component to render stars
const StarRating = ({ stars }: { stars: number }) => {
    return (
        <div className="flex gap-1">
            {[...Array(stars)].map((_, index) => (
                <img 
                    key={index} 
                    src={Star} 
                />
            ))}
        </div>
    );
};

export default function PoBookingCard(data: any) {
    const { theme } = useTheme()
    // let progressPercentage = 0;
    const [progressPercentage, setProgressPercentage] = useState(0);
    const { timeLineData, updateTheTimeLineValue } = useShipDate()

    // Get star rating and text based on current progress
    const { stars, text } = getStarRating(progressPercentage);

    useEffect(() => {
        let Data = timeLineData || [];
        console.log(timeLineData, "data in PoBookingCard",Data);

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
            ? ((findtheOverallCount.otherCount / total) * 100)
            : 0;
            setProgressPercentage(avg.toFixed(1))
            // setProgressPercentage(10)

        // progressPercentage = 10;
        console.log("datafilterRangefilterRange", progressPercentage,avg, findtheOverallCount);

    }, [timeLineData]);



    return (
        <div className="w-full max-w-7xl mx-auto p-4" style={{ paddingBottom: '0px' }}>
            <Card className="p-6 shadow-md relative">
                <div className="flex flex-col gap-2">
                    {/* Header Section */}
                    <div className="flex items-center justify-between">
                        <div>
                            {/* <div className="flex  gap-3" style={{
                                alignItems: 'baseline', lineHeight: '1.5rem'
                            }}>
                                <span
                                    style={{
                                        color: theme.colors.textSecondary,
                                        fontSize: `${getResponsiveSize(1.2, 1.75)}rem`,
                                        fontWeight: 800,
                                    }}
                                >
                                    20
                                </span>
                                <span
                                    style={{
                                        color: theme.colors.textSecondary,
                                        fontSize: `${getResponsiveSize(1.2, 1.75)}rem`,
                                        fontWeight: 800,
                                    }}
                                >
                                    New POs issued
                                </span>
                            </div> */}

                            <div className="flex  gap-3" style={{
                                alignItems: 'baseline'
                            }}>
                                <span
                                    style={{
                                        color: theme.colors.success,
                                        fontSize: `${getResponsiveSize(1.85, 2.05)}rem`,
                                        fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.poBookingPercentageFont.weight,
                                    }}
                                >
                                    {progressPercentage}%
                                </span>
                                <span
                                    style={{
                                        color: theme.colors.textSecondary,
                                        fontSize: `${getResponsiveSize(1.35, 1.55)}rem`,
                                        fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.pobokingDescription.weight,
                                    }}
                                >
                                    PO Booked by Ship-by-Date
                                </span>
                            </div>
                        </div>
                        {progressPercentage > 0 ? <div
                            className="flex items-center gap-2 px-4 py-2 rounded-lg"
                            style={{ backgroundColor: theme.colors.thertiary }}
                        >
                            <StarRating stars={stars} />
                            {/* <span
                                style={{
                                    color: theme.colors.textSecondary,
                                    fontSize: theme.fonts.web.buyerHomePage.poBookingCard.statusMessage.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.statusMessage.weight,
                                }}
                            >
                                {text}
                            </span> */}
                        </div> : null}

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
                                width: '80px',
                                textAlign: 'center',
                            }}
                        >
                            -21 Days
                        </span>
                        <span
                            style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.size,
                                fontWeight: theme.fonts.web.buyerHomePage.poBookingCard.daysFont.weight,
                                width: '80px',
                                textAlign: 'center',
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
                                width: '80px',
                                textAlign: 'center',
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

