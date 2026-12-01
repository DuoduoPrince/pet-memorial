import LegalShell from '../components/LegalShell.jsx'
import { SITE, reportMailto } from '../config/site.js'

export default function ReportPage() {
  return (
    <LegalShell
      title="举报与删除申请"
      intro="如果发现违法违规、侵犯他人权益的内容，或希望删除自己创建的档案和照片，请通过以下邮箱联系我们。我们会认真处理每一条反馈。"
      actions={[
        <a key="report" className="btn-primary" href={reportMailto('举报违规内容', '请填写档案链接或宠物名称、违规说明：\n')}>
          举报违规内容
        </a>,
        <a key="delete" className="btn-quiet" href={reportMailto('申请删除档案', '请填写档案链接或宠物名称、删除原因：\n')}>
          申请删除档案
        </a>,
      ]}
      sections={[
        {
          heading: '举报违规内容',
          paragraphs: [
            '请提供违规档案的链接（或宠物名称）、具体问题说明，以及你的联系方式（选填），以便我们核实和反馈。',
          ],
        },
        {
          heading: '联系邮箱',
          paragraphs: [
            '运营者：' + SITE.operatorName,
            '邮箱：' + SITE.contactEmail,
            '我们会在收到申请后 ' + SITE.responseWorkdays + ' 个工作日内处理，并通过邮件反馈结果。',
          ],
        },
      ]}
    />
  )
}
