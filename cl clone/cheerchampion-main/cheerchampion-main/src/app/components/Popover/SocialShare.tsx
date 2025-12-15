"use client";
import {
  FacebookShareButton,
  LinkedinShareButton,
  TelegramShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  FacebookIcon,
  TelegramIcon,
  TwitterIcon,
  WhatsappIcon,
  LinkedinIcon,
} from "react-share";

interface Props {
  URL: string;
  title: string;
  open:boolean;
  onShareOnSocial:any;
}

export default function SocialSharePopover({ URL, title,open,onShareOnSocial }: Props) {
  if(!open) return null
  return (
        <div className="absolute top-full left-0 mt-2 bg-white border rounded-lg shadow-lg p-3 z-50 flex gap-3">
          <FacebookShareButton url={URL} title={title} onClick={onShareOnSocial}>
            <FacebookIcon size={32} round />
          </FacebookShareButton>
          <TwitterShareButton url={URL} title={title} onClick={onShareOnSocial}>
            <TwitterIcon size={32} round />
          </TwitterShareButton>
          <WhatsappShareButton url={URL} title={title} onClick={onShareOnSocial}>
            <WhatsappIcon size={32} round />
          </WhatsappShareButton>
          <LinkedinShareButton url={URL} title={title} onClick={onShareOnSocial}>
            <LinkedinIcon size={32} round />
          </LinkedinShareButton>
          <TelegramShareButton url={URL} title={title} onClick={onShareOnSocial}>
            <TelegramIcon size={32} round />
          </TelegramShareButton>
        </div>
  );
}