import { ButtonStart } from "../buttonStart";
import css from "./startLanding.module.css";
import Image from "next/image";

export function StartLanding() {
    return (
        <div className={css.container}>
            <div className={css.contentWrapper}>
                <div className={css.content}>
                    <span className={css.title}>Создай дизайн<br></br>мечты за один<br></br>клик!</span>

                    <div className={css.buttonContainer}>
                        <ButtonStart />
                    </div>
                </div>
                
                <div className={css.imageContainer}>
                    <Image src="/landing/casa.svg" alt="Тест за 1 минуту" width={1200} height={1200} className={css.image} priority/>
                </div>
            </div>
        </div>
    );
}