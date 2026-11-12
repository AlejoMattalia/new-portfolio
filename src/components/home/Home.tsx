import { motion } from "framer-motion";
import Tilt from "react-parallax-tilt";
import { useCustomTranslation } from "@/hooks/use-custom-translation";
import PhotoProfile from "@/assets/images/alejomattalia.jpeg";
import { CustomButtom } from "../common/CustomButtom";
import { Icon } from "../common/Icon";
import { downloadCV, redirectWhatsapp } from "@/utils/utils";
import { LinkedinIcon } from "@/assets/icons/LinkedinIcon";
import { GithubIcon } from "@/assets/icons/GithubIcon";
import { WhatsappIcon } from "@/assets/icons/WhatsappIcon";
import { GmailIcon } from "@/assets/icons/GmailIcon";
import { useNavigate } from "react-router-dom";

export const Home = () => {
  const { t } = useCustomTranslation();
  const navigate = useNavigate();

  return (
    <section className="relative z-10 mx-auto grid w-full max-w-[1280px] items-center gap-10 px-6 pt-28 pb-20 md:px-12 lg:min-h-[85svh] lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:pt-36 lg:pb-24 xl:gap-16">

      {/* TEXT CONTENT */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex min-w-0 flex-col items-start justify-center w-full"
      >
        <div className="flex flex-col mb-2">
          <h1 className="text-foreground text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tighter leading-none transition-colors">
            ALEJO <span className="block text-muted">MATTALIA</span>
          </h1>
          <p className="text-muted text-lg mt-4 transition-colors">
            {t("home.title.twoLetter")} {t("home.title.three") || "FULLSTACK DEVELOPER"}
          </p>
        </div>

        <p className="text-muted text-base md:text-lg mt-6 leading-relaxed max-w-[550px] transition-colors">
          {t("home.intro")}
        </p>

        <p className="text-muted text-base md:text-lg mt-4 leading-relaxed max-w-[550px] transition-colors">
          {t("home.focus")}
        </p>

        <div className="flex w-full flex-wrap gap-3 mt-8 sm:flex-nowrap">
          <CustomButtom
            title={t("home.buttons.view_cv")}
            variant="contained"
            handleClick={() => navigate("/cv")}
          />
          <CustomButtom
            title={t("home.buttons.download")}
            variant="outlined"
            handleClick={downloadCV}
          />
          <CustomButtom
            title={t("home.buttons.contact")}
            variant="outlined"
            handleClick={redirectWhatsapp}
          />
        </div>

        <div className="flex gap-4 mt-8 items-center">
          <Icon redirect="https://github.com/AlejoMattalia" icon={<GithubIcon color="currentColor" width="24px" height="24px" />} title="Github" />
          <Icon redirect="https://www.linkedin.com/in/alejo-mattalia/" icon={<LinkedinIcon color="currentColor" width="24px" height="24px" />} title="Linkedin" />
          <Icon redirect="https://wa.me/5493468530707" icon={<WhatsappIcon color="currentColor" width="24px" height="24px" />} title="Whatsapp" />
          <Icon redirect="mailto:alejoomattalia@gmail.com" icon={<GmailIcon color="currentColor" width="24px" height="24px" />} title="Gmail" />
        </div>
      </motion.div>

      {/* IMAGE CONTENT */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
        className="row-start-1 mx-auto flex w-full max-w-[340px] items-center justify-center sm:max-w-[400px] lg:col-start-2 lg:max-w-[520px]"
      >
        <Tilt
          glareEnable={false}
          scale={1.02}
          tiltMaxAngleX={5}
          tiltMaxAngleY={5}
          className="w-full overflow-hidden rounded-[2rem]"
        >
          <img
            src={PhotoProfile}
            alt="Alejo Mattalia"
            width={400}
            height={400}
            fetchPriority="high"
            className="block aspect-square w-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-700"
          />
        </Tilt>
      </motion.div>

    </section>
  );
};
