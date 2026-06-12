package com.loan.application.service;

import com.loan.application.model.AuditLog;
import com.loan.application.model.LoanApplication.Status;
import com.loan.application.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.io.StringWriter;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logStateChange(Long loanApplicationId, String actorId, String action, Status fromStatus, Status toStatus, String reasonCode, String comment) {
        AuditLog log = AuditLog.builder()
                .loanApplicationId(loanApplicationId)
                .actorId(actorId != null ? actorId : "SYSTEM")
                .action(action)
                .fromStatus(fromStatus)
                .toStatus(toStatus)
                .reasonCode(reasonCode)
                .comment(comment)
                .build();
        auditLogRepository.save(log);
    }

    @Override
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }

    @Override
    public String exportLogsToCsv() {
        List<AuditLog> logs = auditLogRepository.findAllByOrderByTimestampDesc();
        StringWriter writer = new StringWriter();
        
        writer.write("id,loanApplicationId,actorId,action,fromStatus,toStatus,reasonCode,comment,timestamp\n");
        
        DateTimeFormatter formatter = DateTimeFormatter.ISO_LOCAL_DATE_TIME;
        for (AuditLog log : logs) {
            writer.write(String.format("%d,%d,%s,%s,%s,%s,%s,%s,%s\n",
                    log.getId(),
                    log.getLoanApplicationId(),
                    escapeCsv(log.getActorId()),
                    escapeCsv(log.getAction()),
                    log.getFromStatus() != null ? log.getFromStatus().name() : "",
                    log.getToStatus().name(),
                    escapeCsv(log.getReasonCode()),
                    escapeCsv(log.getComment()),
                    log.getTimestamp().format(formatter)
            ));
        }
        return writer.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        String escaped = value.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\n") || escaped.contains("\r") || escaped.contains("\"")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }
}
