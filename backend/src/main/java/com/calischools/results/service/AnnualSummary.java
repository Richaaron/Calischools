package com.calischools.results.service;

import java.util.UUID;

public record AnnualSummary(
        UUID studentId,
        Double firstTermAverage,
        Double secondTermAverage,
        Double thirdTermAverage,
        double annualAverage,
        boolean promotionReady) {
}
